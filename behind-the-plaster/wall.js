// The cover as a wall: broken plaster in front, the painted world behind it, and behind that seven paintings that move.
const HEAD = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uSize; uniform vec4 uCover; uniform vec2 uTilt; uniform vec3 uHand; uniform float uT,uDpr;
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
vec2 mirror(vec2 u){return 1.-abs(1.-mod(u,2.));}
`;
// The wall goes on past the edges of the cover: broken openings close in a ragged gold edge, and plain plaster follows.
const WALL = `
uniform sampler2D uWall,uPlain,uMended,uSeam; uniform float uMend;
// At the end new plaster grows in from the broken edges behind a line of gold, and stops around the light on the stair.
vec4 closed(vec2 u,vec4 w,vec2 px){
 if(uMend<=0.) return w; vec2 l=(u-vec2(.5605,.6598))*vec2(1.,1.5486); float d=length(l); vec3 glow=vec3(1.,.66,.26)*uMend*(.26*exp(-d*d*150.)+.07*exp(-d*d*18.))*(.88+.12*sin(uT*.8));
 float y=(u.y*1561.-808.)/753.; if(y<0.) return vec4(w.rgb+glow,w.a); vec2 q=vec2(u.x,y); vec4 s=texture(uSeam,q); float on=smoothstep(s.g-.015,s.g+.008,uMend), front=on*smoothstep(.055,.0,uMend-s.g)*step(.03,s.g)*step(uMend,.94);
 vec3 c=mix(texture(uMended,q).rgb,w.rgb,w.a); float a=max(w.a,on), g=max(s.r*smoothstep(.03,.16,uMend-s.g*.8),front);
 float lean=textureLod(uSeam,q+vec2(-.0016,-.0021),0.).r-textureLod(uSeam,q+vec2(.0016,.0021),0.).r, sheen=pow(.5+.5*sin(px.x*.006+px.y*.004-uT*.55),10.);
 vec3 metal=mix(vec3(.60,.38,.12),vec3(.93,.70,.34),noise(px*.05)*.7+.3*noise(px*.22))-lean*.34+vec3(1.,.82,.48)*sheen*.38; c*=1.-.22*max(0.,lean)*(1.-g); c=mix(c,metal,g*.96);
 c+=glow;
 return vec4(c,a);
}
float past(vec2 u){vec2 d=max(-u,u-1.); return max(d.x,d.y*4.);}
vec4 wall(vec2 px){
 vec2 u=(px-uCover.xy)/uCover.zw; float d=past(u);
 if(d<=0.) return closed(u,texture(uWall,u),px);
 vec4 m=closed(mirror(u),texture(uWall,mirror(u)),px); vec2 w=px/uCover.z; vec2 pu=mirror(vec2(u.x*.97+.03,u.y+.02)); vec3 plain=mix(texture(uPlain,pu).rgb,textureLod(uPlain,pu,7.).rgb,.5);
 float t=.008+.045*noise(w*11.)+.02*noise(w*37.), over=d-t; if(over<0.&&m.a<.5) return m;
 vec3 c=mix(m.a>.5?m.rgb:plain,plain,smoothstep(0.,.05,d)); float gap=(1.-m.a)*step(0.,over);
 c=mix(c,vec3(.86,.62,.30)*(.7+.6*noise(w*60.)),gap*smoothstep(.009,.003,over));
 return vec4(c,1.);
}`;
const QUAD = HEAD + `out vec2 px;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;px=vec2(p.x,p.y)*uSize;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}`;

const BACK = HEAD + `
in vec2 px; out vec4 o;
uniform sampler2D uWall,uBeneath,uPaint,uShade; uniform vec3 uFrame; uniform float uOpen,uDim,uArc,uLive,uMend; uniform int uK; uniform vec4 uNote[8];
float past(vec2 u){vec2 d=max(-u,u-1.); return max(d.x,d.y*1.55);}
float sum(float rate){float s=0.;for(int i=0;i<8;i++)s+=uNote[i].w*exp(-uNote[i].x*rate);return min(s,1.6);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float box(float x,float a,float b,float c,float d){return smoothstep(a,b,x)*(1.-smoothstep(c,d,x));}

// ── the world under the cover, in the cover's own pixels (1008 by 1561) ──
vec3 B(vec2 c){vec2 u=c/vec2(1008.,1561.); u=mirror(u); return texture(uBeneath,vec2(u.x,(u.y*1561.-808.)/753.)).rgb;}
vec3 drift(vec2 c,vec2 v,float per){float p=fract(uT/per),q=fract(p+.5); return mix(B(c-v*per*(p-.5)),B(c-v*per*(q-.5)),abs(1.-2.*p));}
vec3 beneath(vec2 c){
 float hit=sum(1.6); vec2 at=c;
 float leaf=max(1.-smoothstep(95.,150.,c.x),max(smoothstep(925.,960.,c.x),box(c.y,1120.,1140.,1215.,1235.)*(1.-smoothstep(230.,270.,c.x))));
 at+=leaf*vec2(sin(uT*.9+c.y*.018+c.x*.01),cos(uT*.7+c.x*.02))*2.6;                                 // leaves
 float man=box(c.x,405.,440.,560.,590.)*smoothstep(1410.,1470.,c.y); at.y+=man*1.5*sin(uT*1.05);    // he breathes
 vec3 col=B(at);
 float sm=box(c.x,278.,302.,362.,384.)*box(c.y,1190.,1250.,1465.,1498.);                            // smoke
 if(sm>.01){ float w=sin(c.y*.030+uT*1.3)*7.; vec3 s=drift(c+vec2(w*(1.-(c.y-1190.)/310.),0.),vec2(0.,-26.),3.2); col=mix(col,s*(1.15+.8*hit),sm); }
 vec2 sd=c-vec2(565.,1030.); float r=length(sd),stair=smoothstep(-6.,14.,sd.y)*(1.-smoothstep(16.,34.,abs(sd.x))); // light over the stair
 float sk=smoothstep(135.,60.,r)*smoothstep(4.,16.,r)*(1.-stair); if(sk>.01) col=mix(col,drift(c,sd/max(r,1.)*9.,3.),sk);
 float ray=.5+.5*sin(r*.10-uT*1.6); col*=1.+smoothstep(190.,10.,r)*(.25*ray+.7*hit); col+=vec3(1.,.62,.26)*exp(-r*r/5200.)*(.16+.08*sin(uT*.8)+.5*hit);
 float step_=smoothstep(1060.,1100.,c.y)*box(c.x,480.,500.,640.,660.),fall=fract(uT*.10); col*=1.+step_*1.5*exp(-pow((c.y-1040.-fall*420.)/34.,2.))*(1.-fall);        // it comes down the stair
 float L=lum(col);
 float snake=smoothstep(130.,95.,length((c-vec2(205.,1085.))*vec2(1.,1.5))); col*=1.+snake*2.4*pow(.5+.5*sin(c.x*.028+c.y*.016-uT*1.1),10.)*smoothstep(.05,.3,L); // scales
 float web=box(c.x,650.,670.,850.,900.)*box(c.y,1040.,1060.,1215.,1240.); col*=1.+web*smoothstep(.22,.5,L)*2.2*(noise(floor(c/9.)+floor(uT*.0)+vec2(uT*.9,0.))-.35);
 vec2 e=c-vec2(796.,1020.); col+=vec3(1.,.72,.3)*exp(-dot(e,e)/26.)*(.35+.45*pow(.5+.5*sin(uT*.7),6.)+.6*hit);                                        // the lion looks
 float bis=smoothstep(170.,60.,length(c-vec2(810.,1400.))); col*=1.+bis*(.20*sin(uT*.62)+.6*hit)*smoothstep(.03,.2,L);
 vec2 br=c-vec2(738.,1512.); float puff=fract(uT*.16); br+=vec2(26.,6.)*puff; col+=vec3(.55,.42,.30)*exp(-dot(br,br)/(120.+2200.*puff))*(1.-puff)*puff*1.3*fbm(c*.04+uT*.4);
 vec2 pe=c-vec2(497.,1498.); col+=vec3(1.,.7,.3)*exp(-dot(pe,pe)/40.)*.4*pow(.5+.5*sin(uT*1.05+1.),8.);
 return col*1.12;
}

// ── seven paintings. What is stone stays still; only water, cloud, smoke and light move ──
vec3 P(vec2 v){return texture(uPaint,mirror(v)).rgb;}
vec3 soft(vec2 v,float l){return textureLod(uPaint,mirror(v),l).rgb;}
vec3 flow(vec2 v,vec2 vel,float per){float p=fract(uT/per),q=fract(p+.5); return mix(P(v-vel*per*(p-.5)),P(v-vel*per*(q-.5)),abs(1.-2.*p));}
float spark(vec2 v,float n,float rise,float s){float g=0.;for(float i=0.;i<n;i++){float k=uT*(.10+.12*h1(i+s))+h1(i*3.7+s),c=floor(k),l=fract(k);vec2 q=vec2(h1(i*1.9+c*3.1+s)+.03*sin(l*9.+i),h1(i*5.3+c*1.7+s))+vec2(0.,rise*l);vec2 d=(v-q)*vec2(1.,1.);g+=exp(-dot(d,d)*260000.)*sin(l*3.14);}return g;}
vec2 course(float y){ // the river's middle and half width at a height
 float x=.545+.0*y; x=mix(.53,.555,smoothstep(.36,.40,y)); x=mix(x,.475,smoothstep(.41,.475,y)); x=mix(x,.625,smoothstep(.485,.56,y)); x=mix(x,.505,smoothstep(.57,.66,y)); x=mix(x,.565,smoothstep(.67,.77,y)); x=mix(x,.505,smoothstep(.78,.96,y));
 return vec2(x,mix(.012,.12,smoothstep(.38,1.,y)));}
vec3 paint(vec2 v){
 float hit=sum(1.8),quick=sum(5.); vec3 c;
 if(uK==0){ // Being: water, mist, the dust of the ring
  float sea=smoothstep(.64,.665,v.y),dep=(v.y-.64)*2.8; vec2 w=vec2(noise(vec2(v.x*9.+uT*.25,v.y*70.-uT*1.3))-.5,noise(vec2(v.x*14.,v.y*46.-uT*.9))-.5); vec2 q=v+sea*w*vec2(.030,.010)*(.25+dep);
  for(int i=0;i<8;i++){float a=uNote[i].x,y=.645+a*.085; q.x+=sea*uNote[i].w*.022*sin((v.y-y)*190.)*exp(-pow((v.y-y)*17.,2.)-a*.45);}
  c=P(q); vec2 d=v-vec2(.5,.32); float r=length(d),an=uT*.035; float ring=smoothstep(.30,.24,r)*(1.-sea); vec2 e=mat2(cos(an),-sin(an),sin(an),cos(an))*d; c=mix(c,max(P(.5*vec2(1.,.64)+e),c*.55),ring*smoothstep(.02,.06,r));
  c=mix(c,flow(v,vec2(.012,0.),7.),box(v.y,.46,.52,.60,.635)*.9); c*=1.+smoothstep(.10,.0,abs(r-.134))*(.12*sin(uT*.6)+.55*hit);
  c*=1.+sea*(.9*pow(noise(vec2(v.x*40.,v.y*150.-uT*3.)),3.)); for(int i=0;i<8;i++){float a=uNote[i].x,y=.645+a*.085; c+=sea*vec3(1.,.66,.25)*uNote[i].w*.55*exp(-pow((v.y-y)*50.,2.)-pow((v.x-.5)*(9.-a),2.)-a*.5)*noise(vec2(v.x*60.,v.y*120.));}
  return c+vec3(1.,.7,.3)*exp(-pow((r-.134)*16.,2.))*.05*hit; }
 if(uK==1){ // Becoming: the bolt goes dark and strikes again, branch by branch
  float roll=floor(uT*11.); vec2 q=v+vec2((noise(vec2(v.y*16.,roll))-.5)*.010+(noise(vec2(v.y*60.,roll+4.))-.5)*.003,0.)*(.3+quick);
  c=P(q); float on=.42-.26*uLive+.07*sin(uT*7.)*noise(vec2(uT*3.,2.)); vec3 g=soft(v,4.5);
  for(int i=0;i<8;i++){float a=uNote[i].x,down=smoothstep(0.,.10,a-v.y*.13); vec2 at=vec2(.5+uNote[i].z*.22,.86-.62*uNote[i].y); float near=exp(-dot(v-at,v-at)*22.); on+=uNote[i].w*down*(1.5*exp(-a*4.5)+.45*exp(-a*.9)*near+near*1.3*exp(-a*2.2));}
  c=c*on*1.25+g*g*on*1.6+soft(v,6.5)*on*.45; c+=vec3(1.,.72,.3)*spark(v,16.,.22,3.)*(.5+hit)*smoothstep(.45,.0,abs(v.x-.5)); return c; }
 if(uK==2){ // The Fall: the storm wheels round its eye, the seam holds and burns
  vec2 d=v-vec2(.60,.36); float r=length(d*vec2(1.,.9)),sky=smoothstep(.86,.76,v.y); float seam=.525-.045*smoothstep(.1,.33,v.y)*(1.-smoothstep(.33,.5,v.y))+.0*v.y; vec2 tang=vec2(-d.y,d.x)/max(r,.05);
  vec3 st=P(v+vec2((noise(vec2(v.y*18.,floor(uT*10.)))-.5)*.004,0.)),mv=flow(v,-tang*(.020+.016*smoothstep(.5,.1,r)),4.6); float gold=smoothstep(.10,.30,st.r-st.b),bolt=max(gold,exp(-pow((v.x-seam)*26.,2.)));
  c=mix(mv,st,max(bolt*.95,1.-sky)); c=mix(c,c*vec3(.72,.70,.70)+c*c*.7,.4); c*=.80+.5*hit*exp(-r*1.4);
  float near=exp(-pow((v.x-seam)*4.2,2.)); c*=1.+near*1.5*quick*(.7+.6*noise(vec2(uT*18.,v.y*4.))); c+=vec3(1.,.82,.52)*soft(vec2(seam,v.y),4.).r*near*quick*.30;
  float wet=smoothstep(.875,.90,v.y); c*=1.+wet*(1.2*pow(noise(vec2(v.x*50.,v.y*120.-uT*2.)),2.)+quick*exp(-pow((v.x-.52)*5.,2.))); return c+vec3(1.,.75,.4)*spark(v,10.,-.18,9.)*.35*hit; }
 if(uK==3){ // Holding: almost nothing. A pool, a last light, one ripple for a long note
  vec2 pc=(v-vec2(.61,.865))*vec2(1.,3.2); float pool=smoothstep(.02,.05,lum(soft(v,1.)))*box(v.y,.775,.79,.965,.985)*smoothstep(.10,.16,v.x); vec2 q=v; float lit=0.;
  for(int i=0;i<8;i++){vec2 at=vec2(.62+uNote[i].z*.25,2.75+.0*uNote[i].y+.10*(uNote[i].y-.5)); float a=uNote[i].x,r=length(vec2(v.x,v.y*3.2)-at),f=r-a*.075; float wv=exp(-f*f*900.)*exp(-a*.42)*uNote[i].w; q.y+=pool*wv*.012*cos(f*150.); lit+=wv;}
  q.y+=pool*(noise(vec2(v.x*12.,v.y*90.-uT*.5))-.5)*.004; q.x+=box(v.y,.632,.638,.665,.675)*(noise(vec2(v.x*30.,v.y*300.-uT*1.2))-.5)*.012; c=P(q); c+=pool*lit*vec3(.85,.42,.16)*.35;
  float glow=exp(-pow((v.y-.625)*9.,2.)); c*=1.+glow*(.10*sin(uT*.35)+.5*uArc*uLive+.25*hit); c+=vec3(.9,.36,.10)*glow*.10*(uArc*uLive+hit*.5)*step(v.y,.63); return c*1.08; }
 if(uK==4){ // Return: the river runs to us, mist in the valley, the sun climbs
  vec2 k=course(v.y),k2=course(v.y+.01); float gold=smoothstep(.10,.26,P(v).r-P(v).b)*step(.36,v.y),in_=exp(-pow((v.x-k.x)/(k.y*1.5),2.)); float riv=smoothstep(.25,.6,in_)*smoothstep(.36,.385,v.y);
  vec2 vel=vec2((k2.x-k.x)*100.,1.)*mix(.006,.060,smoothstep(.36,1.,v.y)); vec3 st=P(v),mv=flow(v,vel,2.2); c=mix(st,max(mv,st*.55),riv);
  float per=1./max(v.y-.33,.04); float gl=pow(noise(vec2((v.x-k.x)*per*46.,per*9.+uT*2.6)),3.); c+=vec3(1.,.66,.24)*gl*riv*gold*.85;
  for(int i=0;i<8;i++){float a=uNote[i].x,y=.37+.030*a+.030*a*a; vec2 m=course(y); vec2 d=vec2((v.x-m.x)/(m.y*1.1),(v.y-y)/(.012+.05*(y-.37))); c+=vec3(1.,.74,.36)*uNote[i].w*exp(-dot(d,d))*exp(-a*.30)*.8;}
  vec3 ms=flow(v,vec2(.010,0.),8.); c=mix(c,ms,box(v.y,.27,.31,.40,.46)*(1.-in_)*.7); vec2 sd=v-vec2(.55,.305); float r=length(sd); float up=uArc*uLive; c+=vec3(1.,.55,.18)*(exp(-r*r*90.)*(.10+.05*sin(uT*.7)+.40*up+.25*hit)+exp(-r*4.5)*.16*up)*step(v.y,.62);
  float sky=smoothstep(.30,.20,v.y); c=mix(c,flow(v,vec2(.006,0.),9.),sky*.8); return c*(1.+.25*up); }
 if(uK==5){ // Ceremony I: we lean over a well. The ember is a heart, and its light climbs the wall
  vec2 m=vec2(.505,.49); float r=length(v-m),in_=smoothstep(.41,.33,r); vec2 q=v+uTilt*in_*(.41-r)*.22; c=P(q); vec2 em=vec2(.49,.655); float beat=exp(-fract(uT*.85)*5.)+.6*exp(-fract(uT*.85-.18)*6.); beat=mix(beat*.45,hit*1.1,uLive); float re=length(q-em);
  c+=vec3(1.,.42,.12)*(exp(-re*re*2600.)*(.25+1.3*beat)+exp(-re*re*60.)*.20*beat); float wave=0.; for(int i=0;i<8;i++){float a=uNote[i].x; wave+=uNote[i].w*exp(-pow((re-a*.34)*8.,2.)-a*.75);}
  c*=1.+2.6*wave; c+=soft(q,2.)*vec3(1.,.55,.22)*wave*1.8; float an=atan(v.y-m.y,v.x-m.x),rim=smoothstep(.07,.0,abs(r-.415)); c*=1.+rim*1.3*pow(.5+.5*cos(an-uT*.35),6.); return c+vec3(1.,.55,.2)*spark(vec2(v.x,v.y),12.,-.30,21.)*in_*(.4+hit); }
 if(uK==7){ // Who is the Wave: smoke leaves the head, light runs down the profile, and breath goes out from the lips
  v.x+=.09; vec3 st=P(v); float gold=smoothstep(.10,.28,st.r-st.b),smoke=smoothstep(.0,.08,v.x)*(1.-smoothstep(.34,.46,v.x)); vec2 vel=vec2(-.013,-.012)+.010*vec2(noise(v*5.+uT*.05)-.5,noise(v*5.+9.-uT*.04)-.5);
  c=mix(st,flow(v,vel,6.)*1.25,smoke*(1.-gold)); float rim=gold*smoothstep(.50,.62,v.x)*smoothstep(.86,.78,v.y); c*=1.+rim*(1.8*pow(.5+.5*sin(v.y*8.-uT*.9),5.)+.7*hit)+gold*(1.-rim)*(.9*pow(noise(vec2(v.y*9.-uT*.5,v.x*6.)),2.)+.5*hit);
  vec2 lip=v-vec2(.822,.525); float r=length(lip*vec2(1.,1.2)),front=smoothstep(.0,.05,lip.x)*smoothstep(1.1,.2,abs(atan(lip.y,max(lip.x,.001)))); for(int i=0;i<8;i++){float a=uNote[i].x; c+=vec3(1.,.66,.28)*uNote[i].w*front*exp(-pow((r-a*.055)*34.,2.)-a*.8)*.13;}
  return c*1.15+vec3(1.,.66,.28)*spark(v,12.,-.10,70.)*smoothstep(.7,.3,v.x)*.6; }
 // Ceremony II: gold fills the rock, water shimmers, and the ring closes as the song ends
 vec2 d=v-vec2(.51,.362); float r=length(d),an=fract(atan(d.x,d.y)/6.2832+.5); float sea=box(v.y,.755,.775,.90,.95)*smoothstep(.30,.42,v.x); vec2 q=v+sea*vec2(noise(vec2(v.x*10.+uT*.2,v.y*90.-uT*1.4))-.5,0.)*.022; c=P(q);
 float rg=exp(-pow((r-.208)*70.,2.)),done=mix(1.,smoothstep(0.,.05,uArc*1.12-an)*max(smoothstep(0.,.05,an),smoothstep(1.,1.08,uArc*1.12)),uLive); rg*=step(v.y,.6); c=mix(c,.5*(P(v-d*.17)+P(v+d*.17)),min(1.,rg*1.6)*(1.-done)*.9); c+=vec3(1.,.66,.26)*rg*done*(.10+.35*hit+.8*uLive*smoothstep(.86,.95,uArc));
 vec2 s=v-vec2(.51,.69); c+=vec3(1.,.55,.16)*exp(-dot(s,s)*26.)*(.06+.03*sin(uT*.6)+.28*uArc*uLive+.12*hit); float vein=smoothstep(.12,.34,c.r-c.b)*smoothstep(.62,.70,v.y)*(1.-sea);
 float lit=.25; for(int i=0;i<8;i++){float a=uNote[i].x; lit+=uNote[i].w*exp(-pow((v.x-(h1(float(i)+floor(uNote[i].y*37.))*.8))*4.-0.,2.))*(1.8*exp(-a*1.2));} c*=1.+vein*(lit-.25)*1.6; c*=1.+sea*.8*pow(noise(vec2(v.x*46.,v.y*160.-uT*2.4)),2.);
 return c+vec3(1.,.66,.28)*spark(v,22.,-.16,40.)*(.45+hit); }

void main(){
 vec2 u=(px-uCover.xy)/uCover.zw; vec2 c=(u+uTilt*.020)*vec2(1008.,1561.); vec3 col=vec3(.012,.010,.009); if(uOpen<.999){ col=beneath(c)*smoothstep(800.,905.,c.y); col+=vec3(1.,.66,.28)*spark(u*vec2(1.,1.2),26.,-.22,60.)*.6; }
 vec2 pv=(px-uFrame.xy)/uFrame.z+.5+uTilt*.010; if(uOpen>.001){ vec3 p=paint(pv)*uDim; vec2 out_=max(abs(pv-.5)-.5,0.); p*=exp(-dot(out_,out_)*60.); col=mix(col,p,uOpen); }
 vec2 s=px/uSize; float sh=textureLod(uShade,vec2(s.x,1.-s.y)+vec2(-14.,16.)/uSize,2.6).r,sh2=textureLod(uShade,vec2(s.x,1.-s.y)+vec2(-5.,6.)/uSize,1.).r; col*=1.-.62*sh; col*=1.-.45*sh2;
 if(uMend>0.){ vec2 l=((px-uCover.xy)/uCover.zw-vec2(.5605,.6598))*vec2(1.,1.5486); float d=length(l), f=uMend*uMend*(.9+.1*sin(uT*.8)); col=mix(col,vec3(.98,.62,.20)*(.75+.35*noise(l*90.+uT*.2)),f*.85*smoothstep(.075,.012,d)); col+=vec3(1.,.86,.55)*f*exp(-d*d*2600.); } // the light on the stair stays
 col+=(h2(px+fract(uT)*61.)-.5)*.018; o=vec4(max(col,0.),1.);
}`;

const SHARD_V = HEAD + `
layout(location=0) in vec4 aPos; layout(location=1) in vec2 aEdge; layout(location=2) in vec3 aC; // position, centre · edge 0..1, radius · index, seed, size
uniform sampler2D uState; uniform int uPass; out vec2 rest; out vec2 vE; out vec4 vS; out float vTurn;
void main(){ vec4 s=texelFetch(uState,ivec2(int(aC.x)%64,int(aC.x)/64),0); float a=max(s.x,0.); bool moving=a>0.; rest=aPos.xy; vE=aEdge; vS=s; vTurn=0.;
 if((uPass==0||uPass==1||uPass==2)&&moving||(uPass==3||uPass==4)&&!moving||a>2.4){gl_Position=vec4(9.,9.,9.,1.);return;}
 vec2 p=aPos.xy,c=aPos.zw,l=p-c; float g=max(0.,a-.10),sd=aC.y; if(moving){ float ang=(sd-.5)*7.*g*g,t1=(h1(sd*91.)-.3)*6.*g,t2=(h1(sd*37.)-.5)*5.*g; l*=1.-.03*min(1.,a*8.);
  l=vec2(l.x*cos(t2),l.y*cos(t1)); vTurn=sin(t1)*.5+sin(t2)*.5; l=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*l; float z=1.+g*.55*(.4+sd); l*=z; c+=vec2(s.y*g*150.,-40.*g*(h1(sd*13.))+uSize.y*1.55*g*g)+vec2(noise(vec2(uT*30.,sd*9.))-.5,0.)*2.5*step(a,.10); }
 p=c+l; if(uPass==1) p+=vec2(2.5,4.); if(uPass==3) p+=vec2(2.,4.)*(1.+g);
 gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.); }`;
const SHARD_F = HEAD + WALL + `
in vec2 rest; in vec2 vE; in vec4 vS; in float vTurn; uniform int uPass; uniform float uCalm; out vec4 o;
void main(){ vec4 w=wall(rest); if(w.a<.02) discard; if(uPass==0){o=vec4(w.a);return;}
 if(uPass==1||uPass==3){ float n=noise(rest*.35); o=vec4(mix(vec3(.20,.13,.07),vec3(.62,.44,.22),n*n)*w.a,w.a); return; }
 vec3 c=w.rgb; float d=(1.-vE.x)*vE.y; vec2 h=rest-uHand.xy; float near=uHand.z*exp(-dot(h,h)/9000.);
 c*=1.+.055*exp(-dot(h,h)/52000.)*uHand.z; c*=1.-.50*near*smoothstep(1.5,.2,d)*step(.35,noise(rest*.05+3.));   // it gives a little under the hand
 float gold=vS.z*smoothstep(2.3,.7,d); c=mix(c,vec3(.80,.57,.25)*(.75+.55*noise(rest*.12+uT*.3)),gold*.92); c+=vec3(1.,.7,.3)*vS.w*smoothstep(9.,0.,d)*.5;
 c*=1.+clamp(vTurn,-1.,.2)*.5; o=vec4(c*w.a,w.a); }`;

function shader(gl, type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; }
function program(gl, v, f) {
  const p = gl.createProgram(); gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, v)); gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type]; } return { p, u };
}
// Plaster does not break in straight lines: every edge is bent the same way for both of its neighbours.
const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function shatter(W, H, size) {
  const nx = Math.ceil(W / size) + 2, ny = Math.ceil(H / size) + 2, at = (i, j) => [(i - .5 + (rnd(i, j) - .5) * .85) * size, (j - .5 + (rnd(j + 40, i + 9) - .5) * .85) * size], cells = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = at(i, j); let poly = [[c[0] - size * 2, c[1] - size * 2], [c[0] + size * 2, c[1] - size * 2], [c[0] + size * 2, c[1] + size * 2], [c[0] - size * 2, c[1] + size * 2]];
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { if (!a && !b) continue; const o = at(i + a, j + b), mx = (o[0] + c[0]) / 2, my = (o[1] + c[1]) / 2, dx = o[0] - c[0], dy = o[1] - c[1], side = p => (p[0] - mx) * dx + (p[1] - my) * dy, next = [];
      poly.forEach((p, n) => { const q = poly[(n + 1) % poly.length], s = side(p), t = side(q); if (s <= 0) next.push(p); if (s * t < 0) { const k = s / (s - t); next.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } }); poly = next; }
    const rim = []; poly.forEach((p, n) => { const q = poly[(n + 1) % poly.length], flip = p[0] > q[0] || (p[0] === q[0] && p[1] > q[1]), a = flip ? q : p, b = flip ? p : q, len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(len / 9)), seg = [];
      for (let s = 0; s < k; s++) { const f = s / k, key = Math.round(a[0]) * 3 + Math.round(a[1]) * 7, off = s ? (rnd(key, s) - .5) * Math.min(9, len * .22) : 0; seg.push([a[0] + (b[0] - a[0]) * f - (b[1] - a[1]) / len * off, a[1] + (b[1] - a[1]) * f + (b[0] - a[0]) / len * off]); }
      if (flip) { seg.shift(); seg.reverse(); rim.push(p, ...seg); } else rim.push(...seg); });
    cells.push({ c, rim, seed: rnd(i + 3, j + 71) });
  }
  return cells;
}

export async function createWall(canvas, art) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const back = program(gl, QUAD, BACK), shard = program(gl, SHARD_V, SHARD_F);
  const texture = (img, unit, mips = true, alpha = false) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, alpha ? gl.RGBA8 : gl.RGB8, alpha ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, img); if (mips) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
  const [w, b, p] = await Promise.all([art.wall, art.beneath, art.plain].map(load)); texture(w, 0, true, true); texture(b, 1); texture(p, 2); let ending = null;
  const paintings = []; const blank = texture(new ImageData(1, 1), 3, false);
  const stateTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, stateTex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const shade = gl.createTexture(), fbo = gl.createFramebuffer(); let sw = 1, sh = 1, count = 0, W = 1, H = 1; const vao = gl.createVertexArray(), empty = gl.createVertexArray(), buf = gl.createBuffer();
  const set = (pr, u) => { gl.useProgram(pr.p); for (const [n, [loc, type]] of Object.entries(pr.u)) { const v = u[n]; if (v === undefined) continue; if (type === gl.SAMPLER_2D || type === gl.INT) gl.uniform1i(loc, v); else if (type === gl.FLOAT) gl.uniform1f(loc, v); else if (type === gl.FLOAT_VEC2) gl.uniform2fv(loc, v); else if (type === gl.FLOAT_VEC3) gl.uniform3fv(loc, v); else gl.uniform4fv(loc, v); } };
  return {
    cells: [], state: null,
    resize(cw, ch, scale, size) {
      W = cw; H = ch; canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale); this.cells = shatter(W, H, size); const data = [];
      this.cells.forEach((k, i) => k.rim.forEach((p, n) => { const q = k.rim[(n + 1) % k.rim.length], put = (v, e) => data.push(v[0], v[1], k.c[0], k.c[1], e, Math.max(12, Math.hypot(v[0] - k.c[0], v[1] - k.c[1])), i, k.seed, size); put(k.c, 0); data[data.length - 4] = Math.hypot(p[0] - k.c[0], p[1] - k.c[1]); put(p, 1); put(q, 1); }));
      count = data.length / 9; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); [[0, 4, 0], [1, 2, 16], [2, 3, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 36, o); });
      this.rows = Math.ceil(this.cells.length / 64); this.state = new Float32Array(64 * this.rows * 4);
      sw = Math.ceil(W / 4); sh = Math.ceil(H / 4); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, shade); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, sw, sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shade, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    async painting(i, src) { paintings[i] ||= load(src).then(img => texture(img, 3)).catch(err => { paintings[i] = null; throw err; }); const t = await paintings[i]; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.now || blank); return t; },
    ending() { return ending ||= Promise.all([art.mended, art.seam].map(load)).then(([m, s]) => { texture(m, 6); texture(s, 7); return true; }).catch(() => { ending = null; return false; }); }, // fetched when the visitor nears the end
    use(t) { this.now = t; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); },
    render(u) {
      gl.activeTexture(gl.TEXTURE5); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 64, this.rows, 0, gl.RGBA, gl.FLOAT, this.state);
      const all = { ...u, uSize: [W, H], uWall: 0, uBeneath: 1, uPlain: 2, uPaint: 3, uShade: 4, uState: 5, uMended: 6, uSeam: 7 };
      const shards = pass => { set(shard, { ...all, uPass: pass }); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, count); };
      gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, blank); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, sw, sh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); shards(0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, shade); gl.generateMipmap(gl.TEXTURE_2D);
      gl.viewport(0, 0, canvas.width, canvas.height); set(back, all); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); shards(1); shards(2); if (u.falling) { shards(3); shards(4); }
    },
  };
}
