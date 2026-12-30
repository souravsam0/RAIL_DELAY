"""Rebuild the self-contained presentation with Python 3 and DuckDB."""
from pathlib import Path
import json, base64, csv, gzip, sys, math
from collections import defaultdict
import duckdb
here=Path(__file__).resolve().parent
root=here.parent
tables=root/'outputs/research/tables'
cache=root/'tmp/web-test'
cache.mkdir(parents=True,exist_ok=True)
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False).replace('</','<\\/')
def rows(k):
 with (tables/(k+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f))
def b64(x):return base64.b64encode(x).decode('ascii')
def generate():
 con=duckdb.connect()
 con.execute("set threads=4;set memory_limit='1800MB';set TimeZone='Asia/Kolkata'")
 for key in ['runs_summary','passenger_lookup','stops_clean']:
  con.execute("create view "+key+" as select * from read_parquet('"+str((tables/(key+'.parquet')).as_posix()).replace("'","''")+"')")
 cats=('MEX','SUF','RAJ','SHT','DRNT','VNDB','JSH','GBR','TEJ','AMTB','TOD','VNDM','VNDS')
 limits=con.execute(f"""with a as (select term_arr_delay_min d,category in {cats} p from runs_summary where in_terminal_cohort)
 select i, round(100*avg((d<=i)::int),2),round(100*avg((d<=i)::int) filter(where p),2)
 from a cross join range(0,31) t(i) group by 1 order by 1""").fetchall()
 assert limits[15][1:]==(74.83,71.67)
 stops=con.execute("""select case when expected_inter_halts<=5 then 1 when expected_inter_halts<=10 then 2 when expected_inter_halts<=20 then 3 when expected_inter_halts<=30 then 4 else 5 end as g,count(*),round(100*avg((term_arr_delay_min<=15)::int-inter_ontime_share),2) from runs_summary where in_paired_cohort group by 1 order by 1""").fetchall()
 assert [a[2] for a in stops]==[10.14,16.51,23.04,26.14,26.04]
 pairs=con.execute("""select count(*), sum(s.arrival_delay_min>15 and r.term_arr_delay_min<=15),sum(s.arrival_delay_min<=15 and r.term_arr_delay_min>15) from stops_clean s join runs_summary r using(run_id) where r.in_paired_cohort and s.seq=s.max_seq-1 and s.seq>s.min_seq and s.arrival_reported""").fetchone()
 assert pairs==(160895,51094,1807)
 trace=[[r['station_code'],int(r['arrival_delay_min'] or r['departure_delay_min']),(r['scheduled_arrival'] or r['scheduled_departure'])[11:16],(r['actual_arrival'] or r['actual_departure'])[11:16]] for r in rows('rq4_journey_trace')]
 payload=dict(limits=limits,stops=stops,trace=trace,groups=rows('rq3_group_cells'),compare=rows('rq5_comparison'),weeks=rows('rq5_weekly'),paired=rows('rq2_sensitivity')[:3])
 # Same station-event ordering checks as the Colab notebook, section 2.
 con.execute("""create temp table valid as with ordered as (
 select run_id,seq,scheduled_arrival,scheduled_departure,
 if(arrival_reported,actual_arrival,null) ar, if(departure_reported,actual_departure,null) dep
 from stops_clean), t as (
 select *,lag(coalesce(dep,ar) ignore nulls) over w prev_actual,
 lag(coalesce(scheduled_departure,scheduled_arrival) ignore nulls) over w prev_sched
 from ordered window w as (partition by run_id order by seq))
 select run_id from t group by run_id having not bool_or(
 coalesce(ar>dep,false) or coalesce(coalesce(ar,dep)<prev_actual,false) or coalesce(scheduled_arrival>scheduled_departure,false) or coalesce(coalesce(scheduled_arrival,scheduled_departure)<prev_sched,false))""")
 print('Matched journey chronology',flush=True)
 con.execute("""create temp table history as select s.train_number,s.station_code,s.visit,median(s.seq) pos,list(s.arrival_delay_min::int order by s.arrival_delay_min) delays
 from stops_clean s join runs_summary r using(run_id) join valid v using(run_id)
 where r.in_terminal_cohort and s.arrival_reported and (s.has_positive_scheduled_halt or s.stop_role='terminus')
 and s.partition_date::date<=date '2026-12-11' and r.actual_finish<timestamptz '2026-12-13 00:00:00+05:30'
 and r.origin_sched_dep::date<date '2026-12-13'
 group by 1,2,3""")
 data=con.execute("""select l.train_number,l.train_name,l.station_code,l.visit,l.scheduled_ist,l.m2_prob,l.m2_med,l.allowance_min,
 l.evidence_source,l.allowance_source,l.hist_n,h.delays from passenger_lookup l left join history h using(train_number,station_code,visit) order by 1,h.pos,3,4""")
 index={};blocks={};batch=defaultdict(list);total=0
 def pack():
  if batch:blocks[next(iter(batch))[:2]]=b64(gzip.compress(js(batch).encode(),compresslevel=6,mtime=0))
  batch.clear()
 last=''
 while a:=data.fetchmany(2000):
  for num,name,st,visit,time,p,med,allow,src,asrc,n,delays in a:
   assert delays and n==len(delays),(num,st,visit,n,len(delays or []))
   if src=='Local':assert abs(sum(t<=15 for t in delays)/n-p)<1e-6
   if last!=num[:2]:pack();last=num[:2]
   index[num]=name or num
   batch[num].append([st,visit,time,round(100*p,3),med,allow,src[0]+asrc[0],delays])
   total+=1
 pack()
 assert len(index)==10678 and total==165530
 payload['index']=index
 payload['lookup']=blocks
 (cache/'data.json').write_text(js(payload),'utf8')
 print(total,'station visits verified',len(index),'trains',flush=True)
if '--fast' not in sys.argv:generate()
html=(here/'template.html').read_text('utf-8-sig').replace('/*STYLE*/',(here/'style.css').read_text('utf-8-sig')).replace('/*SCRIPT*/',(here/'app.js').read_text('utf-8-sig')).replace('/*DATA*/',(cache/'data.json').read_text('utf8')).replace('COVER_IMG','data:image/png;base64,'+b64((root/'tmp/slides/cover.png').read_bytes()))
target=root/'On Time for Whom - Interactive Demo.html'
target.write_text(html,'utf8')
print(target,target.stat().st_size)

