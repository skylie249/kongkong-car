import os
d=os.path.dirname(os.path.abspath(__file__))
r=lambda f:open(os.path.join(d,f),encoding='utf-8').read()
p=r('page.html').replace('/*@@CHARS@@*/',r('chars.js')).replace('/*@@PHYS@@*/',r('physics.js')).replace('/*@@STAGES@@*/',r('stages.js')).replace('/*@@GAME@@*/',r('game.js'))
eye=r('eyecare.html');i=p.rfind('</body>');p=p[:i]+eye+p[i:]
out=os.path.join(d,'..','index.html')
open(out,'w',encoding='utf-8').write(p)
print(len(p))
