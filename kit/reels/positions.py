# Where the Sun, Moon and planets are: RA and Dec of date, the Moon's distance and how much of it is lit.
import sys,json,datetime as dt
import swisseph as s
q=json.loads(sys.argv[1]);out={}
for w in q['when']:
    t=dt.datetime.fromisoformat(w.replace('Z','+00:00')).astimezone(dt.timezone.utc);j=s.julday(t.year,t.month,t.day,t.hour+t.minute/60+t.second/3600)
    o={'lst':(s.sidtime(j)*15+q['lon'])%360}
    for n,b in dict(Sun=0,Moon=1,Mercury=2,Venus=3,Mars=4,Jupiter=5,Saturn=6).items():
        x=s.calc_ut(j,b,s.FLG_EQUATORIAL|s.FLG_MOSEPH)[0];o[n]=[round(x[0],4),round(x[1],4)]
        if n=='Moon':o['moonKm']=round(x[2]*149597870.7)
    e=(s.calc_ut(j,1,s.FLG_MOSEPH)[0][0]-s.calc_ut(j,0,s.FLG_MOSEPH)[0][0])%360;o['phase']=round(e/360,4);out[w]=o
print(json.dumps(out))
