import swisseph as swe, datetime as dt
from zoneinfo import ZoneInfo
swe.set_sid_mode(swe.SIDM_LAHIRI)
ET=ZoneInfo("America/New_York")
NAK=["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishtha","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"]
SIGN=["Mesha","Vrishabha","Mithuna","Karka","Simha","Kanya","Tula","Vrischika","Dhanu","Makara","Kumbha","Meena"]
F=swe.FLG_SIDEREAL|swe.FLG_SWIEPH|swe.FLG_SPEED
def lon(jd,p): return swe.calc_ut(jd,p,F)[0][0]
def el(jd): return (swe.calc_ut(jd,swe.MOON)[0][0]-swe.calc_ut(jd,swe.SUN)[0][0])%360
def toet(jd):
    y,m,d,h=swe.revjul(jd); return (dt.datetime(y,m,d,tzinfo=dt.timezone.utc)+dt.timedelta(hours=h)).astimezone(ET)
def desc(jd,p=swe.MOON):
    L=lon(jd,p); return f"{SIGN[int(L//30)]} {L%30:.2f}° {NAK[int(L//(360/27))]} pada {int((L%(360/27))//(360/108))+1}"
# usage: python3 sky.py [days_ahead]  -> new/full moons, sign changes and retrograde stations from now, in ET
import sys
_now=dt.datetime.now(dt.timezone.utc)
start=swe.julday(_now.year,_now.month,_now.day,_now.hour+_now.minute/60); end=start+(int(sys.argv[1]) if len(sys.argv)>1 else 30)
jd=start
# phases
for target,name in [(0,"NEW"),(180,"FULL")]:
    jd=start
    while jd<end:
        a=(el(jd)-target+180)%360-180; b=(el(jd+0.5)-target+180)%360-180
        if a<0<=b:
            lo,hi=jd,jd+0.5
            for _ in range(40):
                mid=(lo+hi)/2
                if (el(mid)-target+180)%360-180<0: lo=mid
                else: hi=mid
            print(name,toet(lo).strftime("%a %b %d %Y %I:%M %p ET"),"Moon:",desc(lo),"| Sun:",desc(lo,swe.SUN))
        jd+=0.5
# ingresses & retro
P={"Sun":swe.SUN,"Mercury":swe.MERCURY,"Venus":swe.VENUS,"Mars":swe.MARS,"Jupiter":swe.JUPITER,"Saturn":swe.SATURN,"Rahu":swe.MEAN_NODE}
for n,p in P.items():
    jd=start; ps=int(lon(jd,p)//30); pspd=swe.calc_ut(jd,p,F)[0][3]
    print(n,"now",desc(jd,p),"speed %.3f"%pspd)
    while jd<end:
        jd+=0.25; s=int(lon(jd,p)//30); spd=swe.calc_ut(jd,p,F)[0][3]
        if s!=ps: print("  ingress",n,"->",SIGN[s],toet(jd).strftime("%b %d %Y ~%I %p ET")); ps=s
        if (spd<0)!=(pspd<0) and n!="Rahu": print("  station",n,"retro" if spd<0 else "direct",toet(jd).strftime("%b %d %Y")); 
        pspd=spd
