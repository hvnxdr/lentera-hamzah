s=open('look.js').read()
def cut(a,b): return s[s.index(a):s.index(b)]
head=s[:s.index('// ---------- Hamzah')]
lf="function light("+s.split("function light(",1)[1].split("\n",1)[0]+"\n"
aim="const aim="+s.split("const aim=",1)[1].split("\n",1)[0]+"\n"
setp=cut('// ---------- kampung set',"await house('A'")+cut('async function banana',"await banana('Ba'")
setp=setp.replace("size:60","size:400").replace("trunkM,0.02,3);","trunkM,0.02,3); bake(D.objects.get(n+'Trunk'));")
open('film.js','w').write(head+lf+aim+open('rig_part.js').read()+setp+open('anim_part.js').read())

open('sheet.js','w').write(head+lf+aim+open('rig_part.js').read()+open('sheet_part.js').read())
