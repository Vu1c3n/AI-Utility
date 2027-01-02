# Plays all three eggs with real mouse (or touch-sized) input. python3 play.py OUT [w h] [sloppy]
import sys, math, json; from playwright.sync_api import sync_playwright
out=sys.argv[1]; W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (1280,720); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    g=b.new_page(viewport={'width':W,'height':H}); g.on('console',lambda m:m.type=='error' and errs.append(m.text[:200])); g.on('pageerror',lambda e:errs.append(str(e)[:300]))
    g.goto('file://'+__import__("os").path.abspath("keep-the-white.html")+'?manual=1'); g.wait_for_function('window.K',timeout=90000); g.wait_for_timeout(700)
    st=lambda:g.evaluate('K.s'); run=lambda s,d=False:g.evaluate('([n,d])=>K.step(1/30,n,d)',[max(1,int(s*30)),d]); shot=lambda n:(run(.05,True),g.wait_for_timeout(350),g.screenshot(path=f'{out}-{n}.png'))
    cells=lambda:g.evaluate('K.w.egg.cells.map(c=>c.p)'); M=g.mouse; lines=[]
    def note():
        l=st()['line']
        if l and (not lines or lines[-1]!=l): lines.append(l)
    def face(lon,lat): # turn by dragging the cloth until the shape faces us
        for _ in range(30):
            x,y=g.evaluate('([a,b])=>K.at(a,b)',[lon,lat]); s=st(); bx=g.evaluate('K.box()')
            d=(lon*math.pi/180+s['spin']+math.pi)%(2*math.pi)-math.pi; e=0
            if abs(d)<.12: return
            sx,sy=W*.5,H*.965; M.move(sx,sy); M.down(); k=max(-1.2,min(1.2,-d))*bx['rx']; M.move(sx+k,sy,steps=3); M.up(); run(.03)
    def lean(v):
        for _ in range(40):
            d=v-st()['lean']
            if abs(d)<.06: break
            k='w' if d<0 else 's'; k={'w':'s','s':'w'}[k] if False else k
            g.keyboard.down(k); run(.07); g.keyboard.up(k); n2=v-st()['lean']
            if abs(n2)>abs(d)+.02: k='s' if k=='w' else 'w'; g.keyboard.down(k); run(.14); g.keyboard.up(k)
        run(.3)
    g.click('#go'); run(.5); t0=g.evaluate('performance.now()')
    for n in range(3):
        C=cells(); shot(f'{n}a'); first=True
        while True:
            s=st()
            if s['phase']!='wax': break
            for i in s['missing']:
                c=C[i]; ring=len(c)>90; m=[sum(q[0] for q in c)/len(c),sum(q[1] for q in c)/len(c)]
                if i not in st()['missing']: continue
                if st()['wax']<3:
                    c2=g.evaluate('K.S.screen(K.S.candle.position.clone().add(K.S.look.clone().set(0,1*K.S.candle.scale.x,0)))'); M.move(*c2); M.down(); run(1); M.up(); note()
                lean(max(-.5,min(.5,m[1]*.008)))
                if ring:
                    bx=g.evaluate('K.box()'); 
                    for a in range(12):
                        q=g.evaluate('([l])=>{let b=null;for(let o=-180;o<180;o+=5){const p=K.at(o,l);if(Math.abs(p[0]-(K.box().x+K.box().rx*.78*Math.cos(l*.0174)))<12){const d=K.S.hit(p[0],p[1],K.S.body);if(d&&Math.abs(d.uv.y*180-90-l)<4)b=p}}return b}',[m[1]]) or g.evaluate('([a,b])=>K.at(a,b)',[-st()['spin']*57.3+35,m[1]])
                        M.move(*q); M.down()
                        for _ in range(8): run(.25); note()
                        M.up()
                        if i not in st()['missing']: break
                        if st()['wax']<2:
                            c2=g.evaluate('K.S.screen(K.S.candle.position.clone().add(K.S.look.clone().set(0,1*K.S.candle.scale.x,0)))'); M.move(*c2); M.down(); run(1); M.up()
                    continue
                face(*m)
                for f in (.66,.25,.85):
                    pts=[[m[0]+(q[0]-m[0])*f,m[1]+(q[1]-m[1])*f] for q in c[::max(1,len(c)//10)]]+[[m[0]+(c[0][0]-m[0])*f,m[1]+(c[0][1]-m[1])*f]]
                    M.move(*g.evaluate('([a,b])=>K.at(a,b)',pts[0])); M.down()
                    for q in pts: M.move(*g.evaluate('([a,b])=>K.at(a,b)',q)); run(.07)
                    M.up(); run(.03); note()
                    if i not in st()['missing']: break
            left=st()['missing']
            if left: print('egg',n,'step',s['step'],'left',left)
            if first: shot(f'{n}b'); first=False
            g.evaluate("document.getElementById('dip').click()"); run(.1)
            if st()['phase']=='wax': print('warned'); g.evaluate("document.getElementById('dip').click()")
            run(1.7); 
            if n==2: shot(f'{n}dip{s["step"]}')
            run(2.2); note()
        shot(f'{n}c'); bx=g.evaluate('K.box()'); M.move(bx['x'],bx['y']); M.down()
        for k in range(400):
            a=k*.35; M.move(bx['x']+bx['rx']*.25*math.sin(a),bx['y']+bx['ry']*.8*math.sin(a*.9)); run(.1); note()
            if k==14: shot(f'{n}d')
            if st()['phase']=='judge': break
        M.up(); run(1.6); shot(f'{n}e'); print('egg',n,g.inner_text('#how'),st()['stars'],'melt',round(k*.1,1),'s'); note()
        if g.is_visible('#nextEgg'): g.click('#nextEgg')
        else: print('FAILED EGG'); break
        run(.3)
    run(.8); shot('end'); print('lines heard:',len(lines)); print('errors:',errs)
    b.close()
