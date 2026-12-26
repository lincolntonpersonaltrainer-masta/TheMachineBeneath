// One set of strands. Eleven forms. Water that reflects them. Paper that tears along the visitor's line.
import { SAMPLES, JAG, face } from './shapes.js';

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform float uA,uT,uS,uGap,uBase,uOff,uBreak,uStill,uAud,uDeep,uLevel,uShore,uSong,uArc,uLight; uniform vec4 uHit,uCam,uPluck[4]; uniform vec2 uShaft,uPan;
uniform sampler2D uLine;
const float TAU=6.2831853;
vec4 L0(float u){return texture(uLine,vec2(u,.25));}
// The camera only moves while a song performs. uCam is centre, zoom and roll.
vec2 cam(vec2 p){vec2 q=(p-uCam.xy)*uCam.z; float c=cos(uCam.w),s=sin(uCam.w); return uCam.xy+uPan+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
vec2 uncam(vec2 p){vec2 q=p-uPan-uCam.xy; float c=cos(uCam.w),s=sin(uCam.w); return uCam.xy+vec2(c*q.x+s*q.y,c*q.y-s*q.x)/uCam.z;}
vec4 L1(float u){return texture(uLine,vec2(clamp(u,.001,.999),.75));}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
// Lightning: every few seconds a stroke runs down the bolt, a softer one follows, then it cools.
const float BEAT=3.8;
// While a song plays, its notes are the lightning. uHit is the last note: age, place, strength, number.
float beat(){return uSong>.5?uHit.x:fract(uT/BEAT)*BEAT;} float turnNo(){return uSong>.5?uHit.w:floor(uT/BEAT);}
float strike(float v){float s=beat(),a=s-v*.20,b=s-.50; return smoothstep(0.,.03,a)*exp(-max(a,0.)*2.4)+.55*smoothstep(0.,.05,b)*exp(-max(b,0.)*2.8);}
float pulse(float x,float sharp){return pow(.5+.5*sin(x),sharp);}
float weight(float k){return clamp(1.-abs(uS-k),0.,1.);}
// The Fall, while a song plays: a whole ring at the mouth of the shaft. Each note breaks a piece off, and only the falling pieces light the walls.
float fallR(){return min(.62,uA*.74);} float fallZ(float a){return 1.+a*.22+a*a*.34;}
float shaftLight(vec2 p){float r=length((p-uShaft)/vec2(1.15,1.))+.004,o=.012; for(int i=0;i<4;i++){vec4 q=uPluck[i]; float d=log(r*fallZ(q.x)/fallR()); o+=.85*(.3+q.w)*exp(-q.x*.55)*exp(-d*d*16.);} return o;}
`;

const STRAND = `
uniform float uN; uniform vec2 uPx; uniform vec3 uRing,uWell,uFace; uniform vec4 uFan; uniform vec2 uFanR; uniform vec3 uPointer;
uniform float uBolt,uSway,uSpread,uRiver,uRiverX,uHz1,uHz2,uHz5,uHz6,uSeam;
float jag(float v){return L0(v).a*.7+L0(v*3.1).a*.3;}
float N(float u){return L1(u).b;} // normalised line, clamped
// A string that has been struck: its shape depends on the pitch, and it comes to rest.
float pluck(float u){float o=0.; for(int i=0;i<4;i++){vec4 q=uPluck[i]; float m=2.+floor(q.y*7.); o+=q.w*exp(-q.x*1.6)*cos(TAU*m*u+q.z*3.)*cos(q.x*(8.+m));} return o;}
float crawl(float v){return (noise(vec2(v*6.,uT*.9))-.5)*.10+(noise(vec2(v*24.,uT*3.1))-.5)*.034+(noise(vec2(v*70.,uT*8.))-.5)*.012;}
float around(float a,float f,float s){return noise(vec2(cos(a),sin(a))*f+uT*s+7.);}
vec2 trunk(float v){return vec2(uBolt+N(v)*uSway+jag(v)*uSway*.62+crawl(v)*uSpread*1.2,mix(1.08,-1.02,v));}
vec2 limb(vec2 o,float d,float side,float sp,float ph){
 return o+vec2((side*d*sp+(jag(d*.9+ph)-jag(ph))*.16)*uSpread,-d*1.15);}
vec4 sea(float u,float t,float hz,float amp,float main){
 float q=main>.5?.9:fract(t+uT*.013);
 float z=1./mix(.035,1.05,pow(q,1.5));
 float x=mix(-uA*1.04,uA*1.04,u),wx=x*z/(2.*uA)+.5+q*.7+uT*.018;
 float n=L0(wx).g*.8+jag(wx*.7+q)*.35+.34*sin(wx*5.2+z*.8+uT*1.1);
 float y=hz-1./z+n*amp/z;
 float crest=smoothstep(-.5,1.2,n);
 return vec4(x,y,mix(.7,1.5,q),(.10+crest*crest*1.1)*smoothstep(0.,.06,q)*smoothstep(1.,.86,q)*(main>.5?1.5:1.)); }
vec4 shape(int k,float u,float i,float main){
 float t=(i+.5)/uN,r1=h11(i+3.7),r2=h11(i*1.7+91.3),r3=h11(i*2.3+17.9);
 if(k==0||k==10){
  float s=main>.5?0.:t*2.-1.; s=sign(s)*pow(abs(s),1.4);
  float y=uBase+uOff+L0(clamp(u,.001,.999)).r*(1.-.25*abs(s)*min(uGap,1.))+s*uGap*1.05;
  y+=s*uGap*(.12*jag(u*.6+r1+uT*.006)+.085*sin(u*8.-uT*1.15+abs(s)*6.)+.03*sin(u*21.+uT*1.7+r1*3.));
  return vec4(mix(-uA*1.02,uA*1.02,u),y,main>.5?2.4:.8,main>.5?1.2+1.3*pulse(u*8.-uT*1.4,10.):.42*(1.-abs(s)*.75)*(.55+1.3*pulse(u*8.-uT*1.4+abs(s)*5.+r1,5.))); }
 if(k==1) return sea(u,t,uHz1,.42,main);
 if(k==2){ float a=u*TAU+TAU*.25;
  float hr=L0(u).g, R=uRing.z*(1.+.026*sin(uT*.6)+(around(a,2.6,.32)-.5)*.055);
  if(main>.5) return vec4(uRing.xy+R*(1.+hr*.10)*vec2(cos(a),sin(a)),3.2,1.55+1.5*pulse(a-uT*.8,10.)+.8*pulse(a*2.+uT*.55,16.));
  float c=pow(r1,5.); float q=R*(1.+hr*.10*(1.+c*1.5)+(r2-.5)*.018+c*(.25+.9*around(a,2.2,.30))*(.75+.7*jag(u*1.4+r3+uT*.012)));
  return vec4(uRing.xy+q*vec2(cos(a),sin(a)),.8,.20*(1.-c)+.05+.16*c*pulse(a*2.-uT*1.1+r2*6.,5.)); }
 if(k==3){ if(main>.5){vec2 p=trunk(u);return vec4(p,(2.5+1.6*strike(u))*(1.-u*.5),(1.1+2.3*strike(u))*(1.-uSong));}
  if(i<5.&&uPointer.z>.01){ float b=clamp((1.0-uPointer.y)/2.1+(r1-.5)*.34-.06,.02,.94); vec2 o=trunk(b),to=uPointer.xy-o; float far=length(to),bow=sin(u*3.1416);
   vec2 p=o+to*u+vec2(-to.y,to.x)*bow*((noise(vec2(u*4.+i*9.,uT*3.+i))-.5)*.30+(noise(vec2(u*17.+i*5.,uT*8.))-.5)*.20+(noise(vec2(u*48.+i*3.,uT*12.))-.5)*.07); return vec4(p,1.6,uPointer.z*(.5+1.3*noise(vec2(uT*5.,i*7.)))*smoothstep(1.3,.35,far)); }
  float quick=step(.74,h11(i+140.)),per=.55+.9*h11(i+141.),qt=uT/per+h11(i+142.); float roll=mix(turnNo()*37.,floor(qt)*17.,quick);
  float hot=mix(.42+1.25*strike(r1),1.5*exp(-fract(qt)*4.5)*(1.-.75*uSong),quick); r1=h11(i+roll+3.7); r2=h11((i+roll)*1.7+91.3); r3=h11((i+roll)*2.3+17.9);
  float b=.03+.86*r1,side=r2<.5?-1.:1.,len=(.10+.55*r3*r3*(1.1-b))*mix(1.,.42,quick),sp=.35+1.1*h11(i+55.);
  if(u<b) return vec4(trunk(u),1.,.035*(1.-uSong));
  float d=min((u-b)*2.2,len); vec2 p=limb(trunk(b),d,side,sp,r2);
  float b2=len*(.25+.4*h11(i+7.)); float kid=step(.45,h11(i+77.));
  if(kid>.5&&d>b2) p=limb(limb(trunk(b),b2,side,sp,r2),d-b2,-side*.6,sp*1.3,r3);
  return vec4(p,1.1,(1.-uSong)*(.75*hot*(1.-d/len)*smoothstep(0.,.02,d)+.03*(1.-step(len,d)))); }
 if(k==4){ float v=u; float z=.30*exp(v*3.7);
  float a=r1*TAU+v*4.2+uT*.20+uDeep*2.5; if(main>.5)a=uT*.20+v*7.+uDeep*2.5;
  float rad=(.75+.5*r2)*(1.+L0(a/TAU).g*.30);
  vec2 c=uShaft+vec2(sin(v*3.+1.),cos(v*2.3))*.10*v;
  vec2 p=c+rad*vec2(cos(a),sin(a))*vec2(1.15,1.)/z*.55;
  float seg=floor(u*11.+r3*3.); vec2 e=vec2(h21(vec2(seg,i)),h21(vec2(i,seg+9.)))-.5;
  p+=e*uBreak*vec2(1.6,1.2)+vec2(0.,uBreak*uBreak*(1.+e.x)*1.4);
  return vec4(p,main>.5?2.4:mix(1.3,.6,v),(main>.5?1.0+1.1*pulse(v*9.-uT*1.6,8.):.21+.42*pulse(v*10.-uT*(1.3+r2)+r3*6.3,7.))*smoothstep(1.,.75,v)*pow(max(0.,1.-uBreak),1.5)*mix(main>.5?1.:.35+.65*step(r2,.55),shaftLight(p)*step(r2,.34),uSong)); }
 if(k==5){ float bx=mix(-uA*1.02,uA*1.02,u),land=uHz5-uShore+L0(clamp(u,.001,.999)).r*uShore*1.1;
  if(main>.5) return vec4(bx,uHz5,2.6,1.1+uStill*1.0+.5*pulse(u*6.+uT*.5,8.));
  if(r1>.72){float k=(r1-.72)/.28; k*=k; float rim=step(k,.0025); float ember=.55+1.0*pulse(u*7.-uT*.55,6.)+.5*pulse(u*17.+uT*.8,10.); return vec4(bx,land-k*(.95+land)*1.02-k*L0(clamp(u,.001,.999)).r*.3+jag(u*2.+r2)*.012*k,mix(1.,1.8,rim),mix(.17*(1.-k)*(.4+.6*jag(u*1.3+r3-uT*.012)+.5),.9*ember,rim)*(.6+.6*uStill)); }
  if(r1<.45) return vec4(mix(-uA*1.04,uA*1.04,u),uHz5+(r2-.5)*.014+jag(u+r3)*.004,.8,.10+.14*uStill);
  vec4 w5=sea(u,t,uHz5,.05,0.); w5.w*=.5*smoothstep(-.004,.012,w5.y-land); return w5; }
 if(k==6){ float q=pow(u,1.3),z=1./mix(.04,1.42,q);
  float soft=(N(u-.05)+N(u-.025)+N(u)+N(u+.025)+N(u+.05))*.2;
  float cx=(soft*.55+sin(u*8.5)*.45)*uRiver*u*(1.25-.55*u)+uRiverX*u;
  cx+=(noise(vec2(u*3.4-uT*.22,2.))-.5)*.15*u*uRiver; float w=main>.5?0.:(r1-.5); w*=1.+.30*jag(u*.3+r2);
  return vec4(cx+w*.42/z,uHz6-.95/z+jag(u*1.3+r3-uT*.05)*.014,main>.5?2.6:1.,(main>.5?1.:.20)*(max(.05,.42+1.2*L0(u*1.7+r2-uT*.10).a)+1.9*pulse(pow(u,.7)*19.-uT*(1.7+r2*.9)+r3*6.3,9.))*smoothstep(0.,.22,u)); }
 if(k==7){ float g=main>.5?0.:floor(t*11.); float q=main>.5?.5:r1; float dir=mod(g,2.)<.5?1.:-1.;
  float a=u*TAU+TAU*.25; float R=uWell.z*pow(.60,g);
  float r=R*(1.+L0(u+g*.09+dir*uT*.009).g*.09+(q-.5)*.075*(.5+jag(u*2.+r2)));
  r*=1.+(around(a+dir*uT*.05,2.4,.22)-.5)*.05; float drum=.62+1.15*pulse(uT*1.25+g*.75,5.); drum=mix(drum,.42+2.6*uHit.z*exp(-pow(uHit.x*8.-(9.-g),2.)*.22),uSong);
  vec2 c=uWell.xy+vec2(0.,-.80*(uWell.z-R));
  return vec4(c+r*vec2(cos(a),sin(a)),main>.5?2.6:.8,(main>.5?1.3:.34*pow(.86,g))*drum*(.8+.7*pulse(a-dir*uT*.6,6.))); }
 if(k==8){ vec2 rc=vec2(uFan.x,uFan.z); float R=uFan.w;
  if(main>.5||t<.18){float a=u*TAU+TAU*.25; float q=R*(1.+.02*sin(uT*.6)+(around(a,2.4,.28)-.5)*.045+L0(u).g*.07+(main>.5?0.:(r1-.5)*.03));
   return vec4(rc+q*vec2(cos(a),sin(a)),main>.5?2.4:.7,main>.5?1.35+1.5*pulse(a+uT*.7,9.):.2);}
  float e=fract((t-.18)/.82+uT*.0035); float a=mix(.015,.985,e)*TAU*.5; float l=(.35+.75*r1)*(1.+N(e)*.30)*(.72+.55*noise(vec2(e*9.,uT*.35)));
  float q=.02+u*l; return vec4(uFan.xy+vec2(cos(a)*uFanR.x,sin(a)*uFanR.y)*q,1.,smoothstep(0.,.03,e)*smoothstep(1.,.97,e)*(.55*pow(1.-u,1.6)*(.55+.45*sin(uT*.7+r2*40.))+.34*(1.-u)*pulse(u*8.-uT*1.5+r3*6.3,9.))); }
 vec2 f=L1(u).rg; // 9: the profile
 if(main>.5) return vec4(uFace.xy+f*uFace.z,2.8,1.4+1.2*pulse(u*7.-uT*.7,9.));
 float d=pow(r1,1.6); f.x-=d*.75*(.55+.45*sin(u*3.14))*(1.+.12*jag(u+r2+uT*.008)); f.y+=d*(noise(vec2(u*4.+d*3.-uT*.22,r2*3.))-.5)*.20; f.y*=1.-d*.28; f.x+=(r2-.5)*.012;
 return vec4(uFace.xy+f*uFace.z,.8,.36*pow(1.-d,1.7)*(.35+.9*smoothstep(-.4,.7,jag(u*1.6+r3*4.-uT*.014)))*(.75+.9*pulse(d*9.-uT*1.1+r3*2.,6.))*smoothstep(0.,.10,u)*smoothstep(1.,.9,u));
}
vec4 form(float u,float i,float main){
 int k=int(floor(uS)); float m=fract(uS); vec4 a=shape(k,u,i,main); if(m<.001) return a;
 vec4 b=shape(min(k+1,10),u,i,main); float r=main>.5?.4:h11(i+31.);
 float t=clamp(m*1.5-r*.5,0.,1.); t=t*t*(3.-2.*t); vec4 p=mix(a,b,t);
 float swirl=sin(3.14159*t)*.10; p.xy+=swirl*vec2(jag(u*.6+r),jag(u*.6+r+.4)); return p; }
vec2 hand(vec2 p,float w){vec2 d=p-uPointer.xy; float f=exp(-dot(d,d)*14.); return p+d*f*.55*uPointer.z*w;}
`;

const LINES_V = COMMON + STRAND + `
uniform float uSeg; out float vE; out float vB;
void main(){
 float i=float(gl_InstanceID),main=i>uN-.5?1.:0.;
 float u=float(gl_VertexID/2)/uSeg,e=float(gl_VertexID%2)*2.-1.;
 vec4 p=form(u,i,main); float du=1.5/uSeg; float s=u+du>1.?-1.:1.;
 vec4 q=form(u+du*s,i,main); p.xy=cam(p.xy); q.xy=cam(q.xy);
 vec2 tan=normalize((q.xy-p.xy)*s+1e-6),n=vec2(-tan.y,tan.x);
 float w=main>.5?1.:.35+.65*h11(i+5.);
 float far=main>.5?0.:h11(i+31.); p.xy+=n*uAud*(pluck(u)*.040*(.3+.7*far)+main*L0(u*.999).b*.05); p.w*=uLight; p.xy=hand(p.xy,main>.5?1.:.8);
 float px=p.z*1.9,thin=min(1.,px*uPx.x/1.7); px/=thin; vE=e; vB=p.w*thin; if(abs(p.x)>uA*3.||abs(p.y)>4.) vB=0.;
 gl_Position=vec4((p.xy+n*e*px*uPx.y)/vec2(uA,1.),0.,1.);
}`;
const LINES_F = COMMON + `in float vE;in float vB;out vec4 o;uniform vec3 uCol;
void main(){float g=exp(-vE*vE*5.);o=vec4(uCol*g*vB,1.);}`;

// Every note of the song, drawn as an event that leaves something behind. Its age comes from the song's own clock,
// so any moment of a song looks the same however you got there.
export const NOTES = 24, EACH = 16;
const NOTE_V = COMMON + STRAND + `
uniform vec4 uNote[24],uPiece[24]; uniform float uSeg,uRel,uFin,uFirst,uCount,uPieces; out float vE; out vec3 vC;
vec2 dir(float a){return vec2(cos(a),sin(a));}
vec2 dot_(float u,float r){return dir(u*TAU*5.)*r*(.15+.85*u);} // a filled point of light
float ground5(float x){return uHz5-uShore+L0(clamp(x/uA*.5+.5,.001,.999)).r*uShore*1.1;}
// After the last note every mark lights once more, in the order it was played.
float again(float n){return uFin<0.?0.:exp(-pow((uFin-.45-n*.05)*3.6,2.));}
// Becoming: strikes fade, and each leaves one branch. By the last note they are one tree.
vec2 stem(float y){return vec2((jag(y*.33+.40)-jag(.4-.29))*.10,y);}
vec2 bough(float id,float x,float p,float w){ float h=mix(-.42,.34,fract(id*.618+.13)),wide=min(uA,1.2); vec2 o=stem(h),e=vec2((x*.62+(x<0.?-.14:.14))*wide,h+.20+.40*p),m=stem(h+.10)+vec2((e.x)*.35,.02);
 return mix(mix(o,m,w),mix(m,e,w),w)+vec2(jag(w*.8+id*.31)-jag(id*.31),jag(w*.7+id*.17)-jag(id*.17))*.09*w; }
float crack(float l,float b){return (noise(vec2(l*5.+3.,mod(b+uPieces,uPieces)*7.3))-.5)*.62+(noise(vec2(l*19.,mod(b+uPieces,uPieces)*3.1))-.5)*.20;} // both sides of a break share its edge
vec2 bead2(int n){vec4 q=uNote[n]; return uRing.xy+uRing.z*(1.15+.055*mod(float(n)+uFirst,4.))*dir(TAU*(.68-q.y*.86));}
vec2 sky3(float id,float x0,float v){return vec2(x0+(h11(id*3.1+1.)-.5)*(v-.5)*1.1+jag(v*.8+id*.37)*.17+jag(v*2.7+id*.71)*.05+(noise(vec2(v*22.,uT*4.+id))-.5)*.02,mix(1.1,-.86,v));}
vec4 mark(int k,float u,int n,float j){
 vec4 q=uNote[n]; float a=q.x,p=q.y,x=q.z,s=.35+.75*q.w,H=exp(-a*1.5)*smoothstep(.50,.88,q.w),F=again(float(n)),A=exp(-a*1.5)*(.45+.65*q.w)+.9*F,id=float(n)+uFirst,r=h11(id*13.7+j*3.1),r2=h11(id*5.3+j*7.9+2.),g=u*TAU,open=1.-exp(-a*5.);
 if(k==2){ float th=TAU*(.68-p*.86),R=uRing.z; vec2 b=bead2(n);
  if(j<1.) return vec4(b+dot_(u,.016+.030*A),2.6,1.3+5.*A);
  if(j<2.) return vec4(b+(.03+.34*(1.-exp(-a*2.2)))*dir(g),2.,3.*H);
  if(j<7.){ float m=2.+floor(p*7.),w=j-2.; return vec4(uRing.xy+R*(1.02+(1.5-.13*w)*(1.-exp(-a*.95)))*(1.+.07*A*cos(m*g+w*.3))*dir(g),2.2,4.*H*exp(-w*.28)*(.25+.75*pow(.5+.5*cos(g-th),2.))); }
  if(j<9.){ vec2 o=bead2(n==0?int(uCount)-1:n-1),d=b-o; if(n==0) return vec4(o+d*u,1.9,3.*F); float m=1.+floor(p*5.); vec2 e=o+d*u+vec2(-d.y,d.x)*sin(u*3.1416*m)*.07*A*cos(a*13.)*(j<8.?1.:-1.); return vec4(e,1.9,(.05+3.*A*exp(-pow((u-a*2.4)*3.,2.))+1.1*A)*step(u,a*2.4+.02)); }
  return vec4(b+dir(th+(r-.5)*1.1)*u*(.10+.62*r2)*open,1.6,3.6*A*(1.-u)); }
 if(k==3){ float x0=x*uA*.74; float on=4.4*exp(-a*3.2)*smoothstep(2.2,1.2,a);
  if(j<2.) return vec4(sky3(id,x0,u)+vec2(j*.012*jag(u*3.+id),0.),j<1.?2.2+5.*A:1.2,s*on*1.3*step(u,a*14.)*(j<1.?1.:.5));
  if(j<8.){ float b=.04+.80*r,d=u*(.16+.42*r2*r2*(1.1-b)); vec2 e=limb(sky3(id,x0,b),d,h11(id+j*2.3)<.5?-1.:1.,.4+1.2*r2,r); return vec4(e,1.2,s*on*.75*(1.-u)*step(b,a*14.)); }
  float grow=max(0.,a-.12)*.85,lit=.36+1.9*A;
  if(j<10.){ if(u<.4){ float h=mix(-.42,.34,fract(id*.618+.13)); return vec4(stem(mix(-.90,h,u/.4))+vec2((r-.5)*.016+(id-uFirst-uCount*.5)*.020*pow(1.-u/.4,6.),0.),1.+u*2.5,lit*.42*smoothstep(0.,.07,u)*step(u,grow)); } float w=(u-.4)/.6; return vec4(bough(id,x,p,w)+vec2(0.,(j-8.)*.010*w),2.2-1.2*w,lit*1.25*step(u,grow)); }
  float w=.30+.66*r; vec2 o=bough(id,x,p,w),d=normalize(bough(id,x,p,min(1.,w+.08))-bough(id,x,p,w-.08)); float t=(r2<.5?-1.:1.)*(.45+.5*r); d=vec2(cos(t)*d.x-sin(t)*d.y,sin(t)*d.x+cos(t)*d.y);
  return vec4(o+(d+vec2(jag(u*.4+r)-jag(r),jag(u*.4+r2)-jag(r2))*.8*u)*u*(.09+.17*r2),1.2,lit*(1.-.7*u)*step(.4+.6*w+u*.3,grow)); }
 if(k==4){ vec4 c=uPiece[n]; if(float(n)>=uPieces) return vec4(9.,9.,1.,0.); float hit=step(0.,c.x),R=fallR(),wd=TAU*.5/uPieces; a=max(c.x,0.)*(float(n)>uPieces-1.5?.62:1.); id=float(n);
  if(j<13.){ float l=j/12.-.5,sl=floor((c.y-TAU*.25)/(2.*wd)+.5),gp=.010*min(1.,uHit.w),ph=c.y+mix(-wd+wd*crack(l,sl)+gp,wd+wd*crack(l,sl+1.)-gp,u); vec2 mid=dir(c.y)*R,rel=dir(ph)*R*(1.+l*.115+.022*jag(fract(ph/TAU)*.8)+pluck(ph/TAU)*.014*(1.-hit))-mid;
   float sp=(h11(id*7.7)-.5)*a*2.6,cs=cos(sp),sn=sin(sp); rel=vec2(cs*rel.x-sn*rel.y,sn*rel.x+cs*rel.y); vec2 e=mid*(1.+hit*.07*(1.-exp(-a*9.)))+rel; float tw=-a*a*.045; e=vec2(cos(tw)*e.x-sin(tw)*e.y,sin(tw)*e.x+cos(tw)*e.y);
   float edge=.34+1.7*exp(-pow(l*2.-1.,2.)*9.)+.5*exp(-pow(l*2.+1.,2.)*12.); return vec4(uShaft+e*vec2(1.15,1.)/fallZ(a),2.2/(1.+a*.25),edge*mix(.62+.12*sin(uT*1.3+ph*2.),(.75+6.*exp(-a*3.2))*(.5+.6*c.z)*exp(-a*.30)*smoothstep(7.5,4.5,a),hit)); }
  float ab=max(0.,a-u*.55); vec2 e=dir(c.y+(r-.5)*wd*1.6-ab*ab*.045)*R*(1.+(r2-.5)*.14); return vec4(uShaft+e*vec2(1.15,1.)/fallZ(ab),1.5,hit*2.6*exp(-a*.75)*(1.-u)); }
 if(k==5){ float X=(mix(-.86,.86,p)+x*.05+(h11(id+3.)-.5)*.10)*uA,G=ground5(X)+.004;
  if(j<1.) return vec4(vec2(X,G+.012)+dot_(u,.012+.030*A),2.6,2.2+6.*A);
  if(j<9.){ float h=(.050+.095*r)*(1.+3.2*A)*s; return vec4(X+(r2-.5)*.050*(1.-u)+(noise(vec2(u*2.5-uT*2.2+j,id*3.))-.5)*.05*u*(1.+A),G+u*h,2.2*(1.-u)+.5,(1.9+3.*A)*(1.-u)*(.65+.7*noise(vec2(uT*5.+j,id)))); }
  if(j<13.){ float w=j-9.; return vec4(vec2(X,uHz5-.035)+(.02+.55*(1.-exp(-a*(1.3-.2*w))))*vec2(cos(g),.10*sin(g)),1.3,2.2*H*step(ground5(X),uHz5-.03)); }
  return vec4(X+(noise(vec2(u*9.,uT*3.+j))-.5)*.03+(r-.5)*.02,mix(uHz5,G,u),1.4,(.22+2.*A)*(1.-u*.6)*(.4+.6*noise(vec2(u*30.-uT*3.,j)))); }
 if(k==6){ float v=.83-.68*(1.-exp(-a*.115)); vec4 c=shape(6,v,0.,1.); float z=1./mix(.04,1.42,pow(v,1.3)); vec2 b=c.xy+vec2(x*.24,.05)/z; float bob=.006*sin(uT*1.7+id*2.)/z; b.y+=bob; float up=uFin<0.?0.:smoothstep(.5,2.6,uFin-float(n)*.045); b=mix(b,vec2(0.,uHz6+.045+.16*uArc),up)+vec2(x*.34*sin(up*3.1416),0.); z*=1.+1.4*up;
  if(j<2.) return vec4(b+(j<1.?dot_(u,.030):.062*dir(g))/z*vec2(.78,1.2),j<1.?3.:1.8,(j<1.?2.4:1.1)+5.*A);
  if(j<5.) return vec4(b+vec2((noise(vec2(u*7.-uT*2.,j+id))-.5)*.05+(r-.5)*.02,-.08-u*.32)/z,1.8,1.3*(1.-u)*(.5+.5*noise(vec2(u*20.-uT*4.,j)))+1.5*A*(1.-u));
  if(j<10.){ float w=j-5.; return vec4(b+vec2(0.,-.055)/z+(.03+(1.05-.14*w)*(1.-exp(-a*1.3)))*vec2(cos(g),.24*sin(g))/z,2.,3.6*H); }
  float vv=min(1.,v+u*.10); vec4 t=shape(6,vv,0.,1.); float zz=1./mix(.04,1.42,pow(vv,1.3)); return vec4(t.xy+vec2(x*.24+(r-.5)*(.03+u*.12),0.)/zz,1.,.7*(1.-u)*(1.-up)); }
 if(k==7){ float th=TAU*(.25-(p-.5)*.80),f=1.-exp(-a*3.4); vec2 o=uWell.xy+vec2(0.,-.80*uWell.z),b=uWell.xy+uWell.z*(1.07+.05*mod(id,4.))*dir(th);
  #define ARC(t) (mix(o,b,t)+vec2(-(b-o).y,(b-o).x)*sin((t)*3.1416)*.16*sign(x+.001))
  if(j<1.) return vec4(ARC(f)+dot_(u,.014+.026*A),2.4,1.6+5.*A);
  if(j<6.) return vec4(ARC(max(0.,f-u*(.14+.8*A)))+(r-.5)*.05*u,2.2,5.*A*(1.-u));
  if(j<10.) return vec4(ARC(f)+dir(uT*.1+j*TAU*.125*2.)*u*(.045+.20*A),1.6,(1.5+4.*A)*(1.-u));
  return vec4(o+dir(TAU*.25+(r-.5)*2.2)*u*(.2+.9*r2)*uWell.z*open,1.8,4.5*exp(-a*2.2)*(1.-u)); }
 if(k==8){ float th=mix(.965,.035,p)*TAU*.5+(h11(id+9.)-.5)*.05,L=1.-exp(-a*4.5); vec2 e=vec2(cos(th)*uFanR.x,sin(th)*uFanR.y)*1.12;
  if(j<1.) return vec4(uFan.xy+e*.80*L+dot_(u,.013+.026*A),2.4,1.4+5.*A);
  if(j<12.){ float w=(r-.5)*.075*(1.+1.4*A); vec2 d=vec2(cos(th+w)*uFanR.x,sin(th+w)*uFanR.y)*1.25; return vec4(uFan.xy+d*(.05+.95*u)*L,1.7,(.30+2.6*A)*(1.-u*.8)*(.7+.3*sin(uT*.8+j))); }
  return vec4(vec2(uFan.x,uFan.z)+uFan.w*(1.03+(j-12.)*.03+.9*(1.-exp(-a*1.1)))*(1.+.04*A*cos((2.+floor(p*7.))*g))*dir(g),1.5,2.*H); }
 if(k==9){ vec2 m=uFace.xy+L1(.615).rg*uFace.z+vec2(.015,0.); float w=mod(j,16.);
  if(j<13.) return vec4(m+(.03+a*(.62-.028*w))*(1.+.05*A*cos((2.+floor(p*7.))*(u-.5)*5.))*dir((u-.5)*1.9+(p-.5)*.7),1.5,2.*exp(-a*1.1)*exp(-w*.16)*sin(u*3.1416));
  return vec4(m+dir((p-.5)*1.5+(r-.5)*.3)*(.05+u*.6*open),1.3,2.2*A*(1.-u)); }
 vec2 b=vec2(x*uA*.74,uHz1-.20-.42*p); float far=.35+1.1*(uHz1-b.y);
 if(j<1.) return vec4(b+vec2(0.,.03+.05*(1.-exp(-a*.4)))+dot_(u,.013+.026*A),2.4,1.5+5.*A);
 if(j<8.) return vec4(b+(.02+(.62-.07*j)*far*(1.-exp(-a*1.1)))*vec2(cos(g),.20*sin(g)),2.2,4.*H);
 return vec4(b+vec2((r-.5)*.10*u*u+(r-.5)*.02,u*(.18+.50*r2)*s*open),1.4,2.4*A*(1.-u)); }
void main(){
 int n=gl_InstanceID/16; float j=float(gl_InstanceID%16),u=float(gl_VertexID/2)/uSeg,e=float(gl_VertexID%2)*2.-1.;
 int k=int(floor(uS+.5)); float here=smoothstep(.42,.12,abs(uS-float(k))); vec4 q=uNote[n]; if(k==4){vec4 c=uPiece[n]; q=vec4(c.x<0.?9.:c.x,c.x<0.?.55:c.w*exp(-c.x*.45),0.,0.);} else if(float(n)>=uCount) here=0.;
 vec4 p=mark(k,u,n,j); float du=1./uSeg,s=u+du>1.?-1.:1.; vec4 o=mark(k,u+du*s,n,j);
 p.xy=cam(p.xy); o.xy=cam(o.xy); vec2 t=normalize((o.xy-p.xy)*s+1e-6),nn=vec2(-t.y,t.x);
 float b=max(0.,p.w)*here*uSong*(k==4?1.:(1.+uRel)*(1.-uRel*uRel)); p.xy+=nn*uRel*(k==4?0.:.05)*(h11(j+float(n))-.5);
 float px=p.z*1.9,thin=min(1.,px*uPx.x/1.7); px/=thin; vE=e; float hot=exp(-q.x*3.);
 vC=mix(mix(vec3(1.,.50,.20),vec3(1.,.90,.72),q.y),vec3(1.,.97,.90),hot*.7)*b*thin*(k==0||k==10?0.:1.);
 gl_Position=vec4((p.xy+nn*e*px*uPx.y)/vec2(uA,1.),0.,1.);
}`;
const NOTE_F = COMMON + `in float vE;in vec3 vC;out vec4 o;void main(){o=vec4(vC*exp(-vE*vE*5.),1.);}`;

const DUST_V = COMMON + STRAND + `out float vB;
void main(){float j=float(gl_VertexID);float i=floor(h11(j+.5)*uN),u=h11(j*1.31+4.);
 u=fract(u+uT*.004*(h11(j+2.)-.3)); vec4 p=form(u,i,0.);
 float a=h11(j+8.)*TAU,d=pow(h11(j+9.),3.)*.16; p.xy+=d*vec2(cos(a+uT*.1),sin(a+uT*.13));
 p.y+=uS>3.4&&uS<4.6?fract(h11(j+12.)+uT*.12)*.7-.3:0.;
 float b0=p.w*(.4+.6*sin(uT*(.4+h11(j))+j))*(1.-d*4.);
 // sparks: some of the dust leaves the drawing, lives a moment and dies
 float w3=weight(3.),w5=weight(5.),w6=weight(6.),w7=weight(7.),w8=weight(8.),wm=max(w3,max(w5,max(w6,max(w7,w8)))),big=1.;
 if(wm>0.&&h11(j+40.)<.62){ float rt=w3>0.&&w3>=wm?.45+.75*h11(j+21.):.07+.13*h11(j+21.),c=uT*rt+h11(j+22.),l=fract(c); c=floor(c);
  float s1=h11(j+c*7.1),s2=h11(j*1.3+c*3.3+5.),s3=h11(j*.7+c*5.9+11.); vec2 q; float br;
  if(w3>=wm){ float v=s1<.45?.985:s2; q=trunk(v)+vec2((s3-.5)*.75,.12+.55*h11(j+c+2.))*(s1<.45?1.:.42)*l*uSpread; q.y-=.62*l*l*(s1<.45?1.:.7); br=pow(1.-l,2.)*(.5+2.6*strike(v))*(1.-uSong); big=1.+1.*(1.-l); }
  else if(w5>=wm){ float land=uHz5-uShore+L0(clamp(s1,.001,.999)).r*uShore*1.1; q=vec2(mix(-uA,uA,s1)+(noise(vec2(l*3.+j,uT*.2))-.5)*.30,land+l*(.35+.75*s2)); br=.75*sin(l*3.14)*(.6+.4*sin(uT*3.+j)); }
  else if(w6>=wm){ float u6=pow(l,.8); vec4 r6=shape(6,u6,floor(s1*uN),0.); q=r6.xy+vec2(0.,(s2-.3)*.05*u6); br=1.5*smoothstep(0.,.2,u6)*pow(.5+.5*sin(uT*5.+j),3.); }
  else if(w7>=wm){ vec2 o=uWell.xy+vec2(0.,-.80*uWell.z); q=o+vec2((s1-.5)*l*1.1*uWell.z+(noise(vec2(l*4.+j,uT*.3))-.5)*.22*l,l*(.5+1.3*s2)*uWell.z); br=1.1*pow(1.-l,1.3)*smoothstep(0.,.05,l); }
  else { float a8=s1*TAU*.5; q=uFan.xy+vec2(cos(a8)*uFanR.x,sin(a8)*uFanR.y)*l*(.5+.6*s2); br=.9*sin(l*3.14)*(.6+.4*sin(uT*2.+j)); }
  float k=smoothstep(.35,.95,wm); p.xy=mix(p.xy,q,k); b0=mix(b0,br,k); }
 p.xy=hand(cam(p.xy),1.6); vB=b0*uLight;
 gl_Position=vec4(p.xy/vec2(uA,1.),0.,1.);gl_PointSize=(1.+2.2*pow(h11(j+1.),6.))*big*uPx.x;}`;
const DUST_F = COMMON + `in float vB;out vec4 o;uniform vec3 uCol;void main(){vec2 p=gl_PointCoord*2.-1.;o=vec4(uCol*max(0.,vB)*exp(-dot(p,p)*3.)*1.5,1.);}`;

const QUAD_V = COMMON + `out vec2 sc;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);sc=p*vec2(uA,1.);gl_Position=vec4(p,0.,1.);}`;

const GLOW = `uniform sampler2D uGold;
vec2 toUv(vec2 p){return p/vec2(uA,1.)*.5+.5;}
vec3 glow(vec2 uv,float lod){float r=exp2(lod)*.0011;vec3 s=vec3(0);
 for(int i=0;i<6;i++){float a=float(i)*1.0472+lod;s+=textureLod(uGold,uv+r*vec2(cos(a)/uA,sin(a)),lod).rgb;}return s/6.;}
`;

const WORLD_F = COMMON + GLOW.replace('return p/', 'return cam(p)/') + `in vec2 sc;out vec4 o;
uniform float uHz1,uHz2,uHz5,uHz6,uBolt; uniform vec3 uRing,uWell,uFace; uniform vec4 uFan; 
vec3 water(vec2 p,float hz,vec3 deep,vec3 sky,float chop){
 float d=hz-p.y; float z=1./max(d,.004); vec2 w=vec2(p.x*z,z);
 float fade=exp(-z*.05);
 float a=noise(w*vec2(1.6,5.)+vec2(uT*.16,uT*.8)),b=noise(w*vec2(4.5,14.)-vec2(uT*.2,uT*.6)+9.);
 vec2 n=(vec2(a,b)-.5)*chop; n.x+=(noise(w*vec2(3.,9.)+uT*.3)-.5)*chop;
 vec3 r=vec3(0); float wt=0.;
 for(int i=0;i<7;i++){float f=float(i)/6.; vec2 q=vec2(p.x+n.x*(.05+.10*f),2.*hz-p.y+n.y*.30+(f-.35)*.34*d);
  float k=1.-f*.6; r+=k*(textureLod(uGold,toUv(q),2.).rgb*.55+textureLod(uGold,toUv(q),4.).rgb*.8); wt+=k;}
 r/=wt; r*=mix(1.,.22,smoothstep(.10,.34,d)); float glint=smoothstep(.52,.92,a*.55+b*.55);
 vec3 c=mix(deep,sky,exp(-d*7.)*.8+.12*glint*fade);
 return c+r*(.35+2.4*glint*mix(1.,fade,.5)); }
vec3 mist(vec2 p,float hz,vec3 c){float f=fbm(vec2(p.x*1.4+uT*.05,p.y*4.-uT*.02));return c*f*f*exp(-abs(p.y-hz)*5.)*1.6;}
float isle(vec2 p,float hz,float s,float a){return smoothstep(.0,.006,hz+a*max(0.,fbm(vec2(p.x*2.3+s,s))-.42)*smoothstep(.25,.9,abs(p.x)/uA)-p.y);}
float stars(vec2 p){vec2 g=floor(p*70.);float h=h21(g);vec2 f=fract(p*70.)-.5;return step(.985,h)*exp(-dot(f,f)*30.)*(.5+.5*sin(uT*.6+h*900.));}
vec3 lit(vec2 p,float l){return glow(toUv(p),l);}
vec3 world(int k,vec2 p){
 if(k==0||k==10){float f=fbm(p*2.+uT*.02);return vec3(.012,.011,.012)+lit(p,6.)*f*.5;}
 if(k==1){vec3 s=vec3(.012,.014,.02);if(p.y<uHz1)return water(p,uHz1,s*.5,vec3(.07,.05,.03),.5)*.7;
  float f=fbm(p*vec2(1.2,2.6)+vec2(uT*.045,0.));return s+vec3(.11,.075,.035)*pow(f,2.)*exp(-(p.y-uHz1)*2.2)+stars(p)*.25;}
 if(k==2){vec3 s=vec3(.010,.012,.017);
  if(p.y<uHz2) return water(p,uHz2,vec3(.004,.006,.009),vec3(.055,.045,.032),1.);
  float f=fbm(p*vec2(1.3,2.4)+vec2(uT*.05,2.)); float inside=smoothstep(uRing.z*1.06,uRing.z*.90,length(p-uRing.xy));
  vec3 c=s+f*f*(vec3(.035,.032,.03)+lit(p,6.)*1.6)*(1.-inside*.93)+stars(p)*.3*(1.-inside);
  c+=mist(p,uHz2,vec3(.10,.085,.06)); return mix(c,vec3(.006,.007,.009),isle(p,uHz2,3.,.42)); }
 if(k==3){float f=fbm(p*vec2(1.6,1.9)+vec2(uT*.07,uT*.025)),g=fbm(p*3.2+f*2.+vec2(uT*.05,0.)); float far=mix((h11(turnNo()+.5)-.5)*uA*1.5,uHit.y*uA*.74,uSong),sheet=exp(-pow((p.x-far)*1.5,2.))*smoothstep(-.5,.7,p.y)*strike(.4)*(1.-.62*uSong);
  vec3 c=vec3(.007,.007,.010)+(g*g)*(lit(p,6.)*7.+vec3(.10,.085,.075))+lit(p,7.)*f*f*2.6; c+=g*g*f*vec3(1.05,.84,.6)*sheet*(uA<1.1?.6:1.);
  float rain=noise(vec2(p.x*85.+p.y*15.,p.y*3.2+uT*13.))*noise(vec2(p.x*41.+p.y*7.,p.y*2.+uT*9.)); c+=(lit(p,6.)*1.5+vec3(.012))*smoothstep(.42,.85,rain);
  float gr=-.86+.05*fbm(vec2(p.x*3.,1.)); if(p.y<gr)c=vec3(.004)+lit(vec2(p.x,-1.7-p.y),5.)*.5*noise(p*vec2(30.,90.)+vec2(0.,uT*3.)); return c;}
 if(k==4){vec2 q=(p-uShaft)/vec2(1.15,1.);float r=length(q)+.02,a=atan(q.y,q.x);float z=log(r);
  vec2 w=vec2(a*3./TAU*2.+z*1.4,z*1.5+uT*.22+uDeep*1.6);
  float s1=fbm(vec2(cos(a+z*1.1),sin(a+z*1.1))*2.2+vec2(z*1.7+uT*.24+uDeep*1.6,z)); float s2=fbm(vec2(cos(a+z*1.3),sin(a+z*1.3))*5.+s1*2.5+vec2(z*3.+uT*.34+uDeep*2.,0.));
  float cl=smoothstep(.32,.85,s1*.55+s2*.55); float e=smoothstep(.0,.55,r)*smoothstep(2.3,.5,r);
  vec3 c=cl*cl*vec3(.19,.18,.172)*e+lit(p,5.)*cl*.6; c+=vec3(.16,.045,.03)*smoothstep(.62,.8,s2)*e*.6;
  return c*(1.-smoothstep(.15,.85,uBreak))*mix(1.,shaftLight(p)*.8,uSong); }
 if(k==5){ float g=.55+.6*uStill; float d=p.y-uHz5;
  vec3 dusk=mix(vec3(.75,.27,.07)*g,vec3(.10,.045,.036),smoothstep(0.,.20,d)); dusk=mix(dusk,vec3(.035,.022,.022),smoothstep(.1,1.1,d));
  dusk*=1.-.62*uArc*uSong; dusk+=vec3(1.,.50,.16)*exp(-abs(d)*46.)*.75*g*(.55+.45*exp(-p.x*p.x*.8));
  if(d>0.){float cf=fbm(p*vec2(1.1,5.5)+vec2(uT*.035,4.-uT*.006)); return dusk+stars(p)*1.1*uArc*uSong*smoothstep(.12,.5,d)+(1.-.5*uArc*uSong)*vec3(.62,.23,.06)*smoothstep(.46,.80,cf)*exp(-d*3.2)*.65*g;}
  float land=p.y-(uHz5-uShore+L0(clamp(p.x/uA*.5+.5,.001,.999)).r*uShore*1.1); float rock=fbm(p*vec2(7.,15.)+3.);
  vec3 shelf=lit(p,4.)*rock*1.1*uSong+vec3(.016,.010,.009)*(.3+rock*1.5)+vec3(.55,.21,.06)*g*exp(land*42.)*(.35+rock);
  float m=-d; vec3 seaC=mix(vec3(.46,.17,.05)*g,vec3(.10,.040,.026),smoothstep(0.,.34,m))*(1.-.55*uArc*uSong)*(.40+.62*noise(p*vec2(7.,110.)+vec2(uT*.30,uT*2.0))+1.1*pow(noise(p*vec2(11.,150.)+vec2(-uT*.5,uT*2.8)),4.));
  if(uShore>.3)seaC*=1.-.62*exp(-pow((m-.12)/.065,2.));
  return mix(seaC,shelf,smoothstep(.003,-.003,land)); }
 if(k==6){ float d=p.y-uHz6; float up=.045+.16*uArc*uSong; float sun=length((p-vec2(0.,uHz6+up))*vec2(1.,1.1));
  float f=fbm(p*vec2(1.5,6.)+vec2(uT*.04,1.));
  vec3 c=mix(vec3(.50,.22,.055),vec3(.055,.052,.062),smoothstep(-.02,.52,d+abs(p.x)*.12)); c+=vec3(.75,.36,.09)*smoothstep(.52,.75,f)*exp(-d*3.4)*.75;
  c+=vec3(1.5,.95,.42)*smoothstep(.040,.030,sun)+vec3(1.,.5,.15)*exp(-sun*(5.+.5*sin(uT*.7)))*.65;
  vec2 sr=p-vec2(0.,uHz6+up); c+=vec3(.75,.37,.11)*pow(noise(vec2(atan(sr.y,sr.x)*6.+uT*.07,uT*.16)),3.)*exp(-sun*2.)*1.1;
  for(int j=0;j<5;j++){float t=float(j)/4.; float ridge=uHz6+mix(.13,-.52,t*t)+ (fbm(vec2(p.x*mix(3.,1.3,t)+t*17.,t*9.))-.5)*mix(.18,.5,t)+pow(abs(p.x)/max(uA,.8),1.4)*mix(.08,.52,t)-.06*(1.-t);
   vec3 rc=mix(vec3(.24,.115,.045),vec3(.010,.010,.012),pow(t,.55)); rc+=vec3(.20,.09,.03)*exp(-(ridge-p.y)*9.)*(1.-t)*.8; float tx=fbm(p*vec2(7.,11.)+t*5.); rc*=.6+tx*.8;
   rc+=lit(p,5.)*tx*.55; c=mix(c,rc,smoothstep(0.,.004,ridge-p.y)); float fog=fbm(vec2(p.x*2.2-uT*(.05+.05*t)+t*9.,p.y*6.+t*4.)); c+=vec3(.42,.20,.075)*fog*fog*exp(-abs(ridge-.07-p.y)*15.)*(1.-t)*.55; }
  return c; }
 if(k==7){ vec2 q=p-uWell.xy; float r=length(q)/uWell.z,a=atan(q.y,q.x);
  vec2 w=vec2(cos(a),sin(a)); float n=fbm(w*3.+vec2(r*2.2,0.)),cr=abs(noise(q*4.2+fbm(q*6.)*1.1+4.)-.5),cr2=abs(noise(q*9.+n*2.)-.5);
  float outer=smoothstep(.93,1.03,r+(n-.5)*.10);
  vec3 stone=vec3(.055,.047,.040)*(.25+1.5*n*fbm(q*9.))*exp(-(r-1.)*1.3); stone+=vec3(.55,.33,.12)*smoothstep(.016,.0,cr)*exp(-(r-1.)*2.)*.6; stone*=1.-.6*smoothstep(.03,.0,cr2);
  float bricks=fbm(vec2(a*7.,log(max(r,.02))*13.)); vec3 wall=vec3(.040,.032,.024)*bricks*smoothstep(.15,1.,r)*1.3+lit(p,5.)*bricks*.6;
  vec3 c=mix(wall,stone+lit(p,5.)*n*.5,outer); float em=length(p-(uWell.xy+vec2(0.,-.80*uWell.z)));
  return c+vec3(1.,.42,.12)*(exp(-em*75.)*1.6+exp(-em*13.)*.16)*(.70+.42*pulse(uT*1.25+7.5,5.)+.22*(noise(vec2(uT*3.,2.))-.5)); }
 if(k==8){ float d=p.y-uFan.y; float s=length(p-uFan.xy); vec3 sky=mix(vec3(.42,.20,.055),vec3(.030,.034,.038),smoothstep(-.05,.95,d+abs(p.x)*.16));
  if(d<0.){vec3 c=water(p,uFan.y,vec3(.016,.012,.009),vec3(.42,.21,.06),.9)+vec3(.9,.45,.13)*exp(-abs(p.x)*7.)*smoothstep(.5,.85,noise(vec2(p.x*9.,p.y*70.+uT*2.6)))*.7*exp(d*5.);
   float land=isle(p,uFan.y-.02,8.,.3); return c;}
  float f=fbm(p*vec2(1.3,5.)+vec2(uT*.04,6.)); vec3 c=sky+vec3(.65,.32,.08)*smoothstep(.48,.78,f)*exp(-d*2.6)*.7+stars(p)*.4*smoothstep(.2,.9,d);
  c+=vec3(1.7,1.1,.5)*smoothstep(.055,.035,s)+vec3(1.,.55,.18)*exp(-s*3.6)*.8; c*=1.-.72*smoothstep(uFan.w*1.05,uFan.w*.8,length(p-vec2(uFan.x,uFan.z)))*smoothstep(.10,.32,s); return mix(c,vec3(.03,.018,.01),isle(p,uFan.y,5.,.25)); }
 vec2 q=(p-uFace.xy)/uFace.z; float f=fbm(q*1.6+vec2(uT*.06,1.)),g=fbm(q*3.4+f*2.); float back=smoothstep(.35,-1.3,q.x);
 return vec3(.010,.010,.011)+g*g*vec3(.17,.125,.08)*back*smoothstep(1.6,.4,length(q+vec2(.5,0.)))+lit(p,6.)*f*.9; }
void main(){vec2 p=uncam(sc);int k=int(floor(uS));float m=fract(uS);vec3 c=world(k,p);if(m>.001)c=mix(c,world(min(k+1,10),p),smoothstep(.15,.85,m));o=vec4(c*uLight,1.);}`;

const FINAL_F = COMMON + GLOW + `in vec2 sc;out vec4 o;
uniform sampler2D uWorld,uPlaster;uniform float uHush,uPaper,uInk,uSeam,uFlash,uPxY,uHead,uTop;
float lineY(float x){return uBase+L0(clamp(x/uA*.5+.5,.001,.999)).r;}
vec3 sheet(vec2 p){float r=1008./1560.;vec2 uv=uA>r?vec2(p.x/uA,p.y*r/uA):vec2(p.x/r,p.y);uv=uv*.5*.96+.5;uv=1.-abs(mod(uv,2.)-1.);
 vec3 t=texture(uPlaster,vec2(uv.x,uv.y)).rgb; float f=fbm(p*vec2(34.,21.)),g=noise(p*vec2(210.,240.)),h=fbm(p*1.7+3.);
 float fib=smoothstep(.80,.90,noise(p*vec2(16.,130.)+f*4.))*.022+smoothstep(.82,.92,noise(p*vec2(110.,18.)+f*4.))*.016;
 t=mix(vec3(.93,.90,.835),t*vec3(1.02,1.,.96),uTop>.5?.86:.42); return t*(.945+.06*f+.035*g+.03*h-fib); }
// light through water, moving slowly over the sheet
float sun(vec2 p){float a=noise(p*2.1+vec2(uT*.13,-uT*.09)),b=noise(p*2.6+vec2(-uT*.11,uT*.12)+5.),f=pow(max(0.,1.-abs(a-b)*2.),4.);return .96+.055*f+.07*(noise(p*.8+uT*.06)-.5);}
// cracks leave the tear, wander, fork once and die at their own length
float splits(vec2 q,float d,float grow){float o=0.;
 for(int j=0;j<2;j++){float f=j==0?2.3:5.1,x=q.x*f+(fbm(q*vec2(1.3,1.9)+float(j)*9.)-.5)*(j==0?1.5:1.9)+(noise(q*19.)-.5)*.055;
  float id=floor(x),len=(.10+.52*pow(h11(id+float(j)*31.),2.))*(j==0?1.:.55)*grow,k=max(0.,1.-d/max(len,.001));
  float c=abs(fract(x)-.5); o=max(o,smoothstep(.030*k+.004,.0,c)*smoothstep(0.,.25,k));
  float fk=abs(fract(x)-.5-sign(h11(id+3.)-.5)*max(0.,d-len*.35)*f*.55); o=max(o,smoothstep(.018*k+.003,.0,fk)*smoothstep(0.,.3,k)*step(len*.35,d)*.8);}
 return o*smoothstep(0.,.02,grow);}
// returns colour and coverage for one half; side is +1 above the line, -1 beneath it
vec4 half_(vec2 p,float side,float g,out float d){
 vec2 q=p; q.y-=side*g; float lift=1.+g*.22; q/=vec2(lift,mix(1.,lift,.4));
 float L=lineY(q.x),e=smoothstep(0.,.10,g);
 float n1=(fbm(q*vec2(13.,13.)+side*5.)-.45)*.055+(noise(q*vec2(70.,60.))-.5)*.006, n2=.005+pow(fbm(q*vec2(9.,5.)+side*9.+4.),2.)*.075+pow(noise(vec2(q.x*260.+q.y*90.*side,q.y*20.)),3.)*.020;
 d=side*(q.y-L); float top=d-n1*e-.010*e, core=top+n2*e;
 float px=uPxY*1.2; float at=max(smoothstep(-px,px,top),1.-step(.0005,g)),ac=smoothstep(-px,px,core);
 vec3 s=sheet(q);
 float curl=smoothstep(.16,0.,top)*e; s*=1.-curl*.16*(side>0.?1.:.35); s+=vec3(.10,.09,.06)*smoothstep(.05,.0,top)*e*(side<0.?1.:.2);
 float crack=splits(q+side*3.,max(0.,d),min(1.,g*2.4+uFlash*.12));
 s=mix(s,vec3(.20,.13,.065),crack*.85); s+=vec3(.30,.19,.06)*crack*min(1.,g*2.);
 vec3 pulp=vec3(.985,.95,.87)*(.80+.24*noise(vec2(q.x*240.+q.y*80.*side,q.y*24.)))*(.80+.20*smoothstep(0.,.02,core));
 return vec4(mix(pulp,s,at),ac); }
vec3 tone(vec3 c){c=max(vec3(0),c);return c*(2.35*c+.10)/(c*(2.2*c+.62)+.13);}
void main(){
 vec2 uv=toUv(sc);
 vec3 L=texture(uGold,uv).rgb,G=glow(uv,2.)*.30+glow(uv,3.5)*.30+glow(uv,5.)*.34+glow(uv,6.5)*.30;
 vec3 c=texture(uWorld,uv).rgb+L+G;
 c*=1.-uHush; c*=1.-.32*smoothstep(.5,1.5,length(sc/vec2(max(uA,.9),1.)));
 c*=mix(.14,1.,smoothstep(1.-uHead*.75,1.-uHead*1.7,sc.y));
 vec3 night=pow(tone(c),vec3(1./1.06));
 night.g*=.955; night.b*=.97; vec3 col=night;
 if(uPaper>.5){
  vec2 p=sc-vec2(0.,uOff); float da,db;
  vec4 a=vec4(0),b=a; bool closed=uGap<.0005;
  if(closed){da=p.y-lineY(p.x);db=-da;a=vec4(sheet(p),1.);if(uFlash>.02)a.rgb=mix(a.rgb,vec3(.20,.13,.065),.85*splits(p+(da>0.?3.:-3.),abs(da),uFlash*.12));b=a;}
  else{if(uTop>.5)a=half_(p,1.,uGap,da);else da=-9.;b=half_(p,-1.,uGap,db);}
  float sh=max(exp(-max(0.,-da)*7.)*.75,exp(-max(0.,-db)*12.)*.45)*smoothstep(0.,.12,uGap);
  col*=1.-sh*.85;
  float dist=1.;
  if(closed){vec2 v=vec2(p.x-.032,lineY(p.x-.032));for(int i=1;i<=16;i++){float x=p.x-.032+float(i)*.004;vec2 n=vec2(x,lineY(x)),e=n-v,f=p-v;dist=min(dist,length(f-e*clamp(dot(f,e)/dot(e,e),0.,1.)));v=n;}}
  float rough=.6+.8*noise(p*vec2(80.,60.)); float ink=L1(p.x/uA*.5+.5).a;
  float w=uPxY*2.4;
  vec3 pa=mix(a.rgb,b.rgb,step(p.y,lineY(p.x)));
  if(closed){ float line=smoothstep(w*rough*.8+uPxY*.7,w*rough*.8-uPxY*.7,dist);
   float run=pulse(p.x*1.9-uT*1.25,14.); float ghost=smoothstep(uPxY*1.6,0.,dist)*(.30+.55*run)*(1.-ink)*uInk;
   pa=mix(pa,vec3(.17,.12,.075),max(line*ink*uInk*(1.-uSeam),ghost)); pa=mix(pa,vec3(1.,.66,.22),line*ink*uInk*(1.-uSeam)*run*.95); pa+=vec3(.30,.17,.03)*exp(-dist*26.)*run*(1.-uSeam)*ink*uInk*.45;
   float gold=smoothstep(w*1.4*rough+uPxY*.7,w*1.4*rough-uPxY*.7,dist)*uSeam; float gl=.95+.35*noise(p*vec2(46.,90.))+.22*sin(p.x*4.+p.y*9.+uT*.9)+1.0*pulse(p.x*1.7-uT*.95,18.);
   pa*=1.-.20*smoothstep(.022,.004,dist)*uSeam; pa=mix(pa,vec3(.79,.54,.19)*gl,gold);
   float br=uSeam>.01?splits(p+(da>0.?3.:-3.),abs(da),.42)*uSeam*smoothstep(.30,.24,abs(p.y-uBase)):0.; pa=mix(pa,vec3(.73,.52,.22)*gl,br*.9);
   col=pa*sun(p); }
  else { float sl=sun(p); col=mix(col,b.rgb*sl,b.a); col=mix(col,a.rgb*sl,a.a);
   float gleam=exp(-max(0.,max(da,db))*26.)*smoothstep(0.,.05,uGap)*(1.-smoothstep(.5,1.4,uGap)); col+=vec3(.55,.30,.08)*gleam*.28*max(a.a,b.a); }
 }
 if(uPaper>.5&&uGap<1.)col*=1.+.05*(sc.y-sc.x*.35)*(1.-uGap);
 col+=(h21(gl_FragCoord.xy+fract(uT)*61.)-.5)*.022; o=vec4(col,1.);
}`;

export function createWorld(canvas, plasterUrl, quality) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  function program(v, f) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      p['s' + type] = s;
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(p), gl.getShaderInfoLog(p['s' + gl.VERTEX_SHADER]), gl.getShaderInfoLog(p['s' + gl.FRAGMENT_SHADER]));
      return null;
    }
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
    return { p, u };
  }
  const lines = program(LINES_V, LINES_F), dust = program(DUST_V, DUST_F), notes = program(NOTE_V, NOTE_F), world = program(QUAD_V, WORLD_F), final = program(QUAD_V, FINAL_F);
  if (!lines || !dust || !notes || !world || !final) return null;
  gl.bindVertexArray(gl.createVertexArray());

  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); return t; };
  const param = (min, wrap) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  const lineTex = tex(); param(gl.LINEAR, gl.REPEAT);
  const data = new Float32Array(SAMPLES * 2 * 4);
  const plaster = tex(); param(gl.LINEAR, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([233, 226, 209, 255]));
  const img = new Image();
  img.onload = () => { gl.bindTexture(gl.TEXTURE_2D, plaster); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); api.dirty = true; };
  img.src = plasterUrl;

  const gold = { t: tex(), f: gl.createFramebuffer() }, ground = { t: tex(), f: gl.createFramebuffer() };
  let W = 0, H = 0, scale = quality.scale;
  function size() {
    W = Math.max(2, Math.round(canvas.clientWidth * scale)); H = Math.max(2, Math.round(canvas.clientHeight * scale));
    canvas.width = W; canvas.height = H;
    for (const [o, w, h, mip] of [[gold, W, H, 1], [ground, Math.ceil(W * quality.world), Math.ceil(H * quality.world), 0]]) {
      o.w = w; o.h = h; gl.bindTexture(gl.TEXTURE_2D, o.t); param(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0);
    }
  }
  function use(pr, s) {
    gl.useProgram(pr.p);
    for (const [name, [loc, type]] of Object.entries(pr.u)) {
      const v = s[name]; if (v === undefined) continue;
      if (type === gl.SAMPLER_2D) gl.uniform1i(loc, v);
      else if (type === gl.FLOAT) gl.uniform1f(loc, v);
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(loc, v);
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(loc, v);
      else gl.uniform4fv(loc, v);
    }
  }
  const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
  const api = {
    dirty: true,
    resize: size,
    lower() { if (scale <= 0.6) return false; scale *= 0.8; quality.dust = Math.round(quality.dust * 0.6); size(); return true; },
    setLine(line, ink) {
      for (let i = 0; i < SAMPLES; i++) {
        const f = face(i / (SAMPLES - 1));
        data.set([line.h[i], line.loop[i], 0, JAG[i]], i * 4);
        data.set([f[0], f[1], line.n[i], ink ? ink[i] : 1], (SAMPLES + i) * 4);
      }
      api.upload();
    },
    setAudio(wave) { for (let i = 0; i < SAMPLES; i++) data[i * 4 + 2] = wave ? wave[i] : 0; api.upload(); },
    upload() { bind(0, lineTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, SAMPLES, 2, 0, gl.RGBA, gl.FLOAT, data); api.dirty = true; },
    render(s) {
      s.uLine = 0; s.uGold = 1; s.uWorld = 2; s.uPlaster = 3; s.uN = quality.strands; s.uSeg = quality.segments;
      s.uPx = [scale, 1 / canvas.clientHeight]; s.uPxY = 2 / H; s.uHead = Math.max(.002, 108 / canvas.clientHeight * (1 - (s.away || 0)));
      bind(0, lineTex);
      const dark = s.warm || (!(s.uPaper > .5 && s.uGap < .0005) && !s.covered), full = !s.warm; // warm: one tiny hidden frame, so the first real one is ready
      if (dark) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, gold.f); gl.viewport(0, 0, full ? W : 1, full ? H : 1); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        use(lines, s); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (quality.segments + 1) * 2, quality.strands + 1);
        use(dust, s); gl.drawArrays(gl.POINTS, 0, quality.dust);
        if (s.notes || s.warm) { use(notes, { ...s, uSeg: 96 }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 194, (s.notes || 1) * EACH); } gl.disable(gl.BLEND);
        bind(1, gold.t); gl.generateMipmap(gl.TEXTURE_2D);
        gl.bindFramebuffer(gl.FRAMEBUFFER, ground.f); gl.viewport(0, 0, full ? ground.w : 1, full ? ground.h : 1); use(world, s); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      bind(1, gold.t); bind(2, ground.t); bind(3, plaster);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); use(final, s); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
  size();
  return api;
}
