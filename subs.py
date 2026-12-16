H="""[Script Info]
ScriptType: v4.00+
PlayResX: 960
PlayResY: 540
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV
Style: S,Adwaita Sans,25,&H00FFFFFF,&H00201008,&H80000000,1,1,2,1,2,60,60,24
Style: T,Adwaita Sans,66,&H0090D8FF,&H00201008,&H80000000,1,1,2,2,8,40,40,48
[Events]
Format: Layer, Start, End, Style, Text
"""
L=[(2.6,6.4,"Malam itu, seluruh kampung tiba-tiba gelap gulita."),(6.9,10.5,"Hamzah anak paling kuat di kampung."),(11,14.6,"Tapi ia punya satu rahasia: ia takut gelap."),(14.6,18.9,"Lalu ia teringat Nenek, yang sendirian di ujung jalan."),(20.1,23.6,"Ia melangkah pelan. Bayangan besar itu…"),(25.1,28.6,"…ternyata cuma kucing dan pohon pisang!"),(30.5,33.5,"Satu per satu, tetangga ikut menyalakan lampu."),(33.5,37,"Jalan yang gelap pun menjadi terang."),(39.4,42.05,"“Kamu tidak takut, Hamzah?” tanya Nenek."),(42.1,45.6,"“Takut, Nek. Tapi aku tetap datang.”"),(48.5,53.6,"Ternyata, yang paling kuat dari Hamzah\\Nbukan ototnya, melainkan hatinya.")]
f=lambda t:"0:%02d:%05.2f"%(t//60,t%60)
open('subs.ass','w').write(H+"".join(f"Dialogue: 0,{f(a)},{f(b)},S,{{\\fad(150,150)}}{t}\n" for a,b,t in L)+f"Dialogue: 0,{f(52.6)},{f(56)},T,{{\\fad(600,0)}}Lentera Hamzah\n")
