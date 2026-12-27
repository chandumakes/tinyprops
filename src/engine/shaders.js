// The look: soft studio light, a sun shadow, a sky shadow, and a few special materials.
// Written tightly on purpose, because shaders are downloaded exactly as they are here.

export const VS = `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;uniform mat4 M,V,S,U;uniform vec3 eye;out vec3 w,k,s,a,h,v;
void main(){vec4 b=M*vec4(p,1);w=b.xyz;mat3 m=mat3(M);k=mat3(cross(m[1],m[2]),cross(m[2],m[0]),cross(m[0],m[1]))*n;s=(S*b).xyz*.5+.5;a=(U*b).xyz*.5+.5;h=p;v=(inverse(M)*vec4(eye,1)).xyz-p;gl_Position=V*b;}`;
export const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 w,k,s,a,h,v;uniform vec3 C,E,eye,PC;uniform vec4 Q,P,F;uniform float ground,night;uniform vec2 look;uniform mat4 M;uniform sampler2DShadow H;uniform sampler2D D,A;out vec4 o;
const vec3 L=vec3(-.414,.761,.499);
vec2 disk(float i,float n,float r){float a=i*2.39996+r;return sqrt((i+.5)/n)*vec2(cos(a),sin(a));}
float grit(){return fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;}
float hash(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+e.yyy),f.x),f.y),f.z);}
// Sunlight: sharp where things touch, softer further away.
float lit(float bias){float r=grit(),z=s.z-bias,c=0.,n=0.;for(float i=0.;i<8.;i++){float d=texture(D,s.xy+disk(i,8.,r)*.035).r;if(d<z){c+=d;n++;}}if(n<1.)return 1.;
 float q=clamp((z-c/n)*.16,.004,.014),t=0.;for(float i=0.;i<16.;i++)t+=texture(H,vec3(s.xy+disk(i,16.,r)*q,z));return t/16.;}
// Skylight: how much of the room above is blocked.
float open(float reach){float r=grit(),t=0.;for(float i=0.;i<12.;i++){vec2 d=disk(i,12.,r)*reach;float z=(a.z-.004-texture(A,a.xy+d).r)*11.9,l=length(d)*5.8;if(z>0.)t+=clamp(z/(l+.05)*1.1,0.,1.)*smoothstep(3.4,.2,z);}return 1.-t/12.;}
float soft(vec3 d,vec3 l,vec2 z,float b){l=normalize(l);vec3 u=normalize(cross(vec3(0,1,0),l)),t=cross(l,u);float f=dot(d,l);if(f<=0.)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,t))/f)-z;return smoothstep(b,-b,q.x)*smoothstep(b,-b,q.y)*smoothstep(0.,.25,f);}
vec3 room(vec3 d,float r){float b=.04+r*1.1;vec3 c=mix(vec3(.24,.225,.21),vec3(.74,.75,.76),smoothstep(-.2-r*.8,.6+r*.6,d.y));
 c+=vec3(1.,.97,.92)*3.6*soft(d,vec3(-.8,1.,.75),vec2(.5,.42),b)/(1.+r*1.6);c+=vec3(.86,.93,1.)*2.2*soft(d,vec3(1.3,.45,.35),vec2(.2,.8),b)/(1.+r);
 c+=vec3(1.,.98,.95)*1.15*soft(d,vec3(-.35,.36,1.2),vec2(.95,.42),b+.12)/(1.+r*.5);c*=1.-.28*soft(d,vec3(.55,-.02,1.),vec2(.3,.16),b+.06);return c;}
// The first facet a ray meets from inside the stone: its slope, and how far away.
vec4 facet(vec3 p,vec3 d){vec4 b=vec4(0,1,0,9.);if(d.y>0.)b.w=(1.62-p.y)/d.y;
 for(int k=0;k<7;k++){vec4 q=k==0?vec4(.4696,.8829,1.6559,0):k==1?vec4(.896,.444,1.3606,0):k==2?vec4(1,0,.9239,0):k==3?vec4(.7907,-.6122,.0387,0):k==4?vec4(.6585,.7526,1.5616,1):k==5?vec4(.6977,-.7164,-.1118,1):vec4(.7573,-.653,-.0392,1);
  float g=.7853982,a=(floor(atan(d.z,d.x)/g-q.w*.5+.5)+q.w*.5)*g;for(float i=-2.;i<3.;i++){float e=a+i*g;vec3 n=vec3(cos(e)*q.x,q.y,sin(e)*q.x);float f=dot(n,d);if(f>.0001){float t=max(0.,(q.z-dot(n,p))/f);if(t<b.w)b=vec4(n,t);}}}return b;}
vec3 stone(vec3 N,vec3 V){mat3 m=mat3(M);vec3 n=normalize(transpose(m)*N),d=refract(-normalize(v),n,.45),p=h,c=vec3(0),thru=vec3(1);float far=0.;
 for(int i=0;i<5;i++){vec4 q=facet(p,d);p+=d*q.w;far+=q.w;vec3 tint=pow(C,vec3(.35+far*.42));vec3 a=refract(d,-q.xyz,2.04),e=refract(d,-q.xyz,2.22),g=refract(d,-q.xyz,2.42);float k=1.;
  if(dot(e,e)>.1){float z=1.-max(0.,dot(e,q.xyz));k=.12+.88*z*z*z*z*z;vec3 l=vec3(room(normalize(m*(dot(a,a)>.1?a:e)),.02).r,room(normalize(m*e),.02).g,room(normalize(m*(dot(g,g)>.1?g:e)),.02).b);l=l*.7+l*l*.4+vec3(.1,.2,.26);c+=thru*(1.-k)*l*tint;}thru*=k;d=reflect(d,q.xyz);}
 float nv=max(dot(N,V),0.),f=.1+.9*pow(1.-nv,5.);return c*(1.-f)+thru*pow(C,vec3(far*.42))*.95+room(reflect(-V,N),.02)*f+E;}
vec2 brdf(float r,float v){vec4 a=r*vec4(-1,-.0275,-.572,.022)+vec4(1,.0425,1.04,-.04);float b=min(a.x*a.x,exp2(-9.28*v))*a.x+a.y;return vec2(-1.04,1.04)*b+a.zw;}
vec3 tone(vec3 c){c=max(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.2*look.x),0.);c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c*1.75;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));return clamp(mix(c,c*c*(3.-2.*c),.24*look.y+.12*(look.y-1.)),0.,1.);}
void main(){vec3 lamp=P.xyz-w;float ld=dot(lamp,lamp),K=F.x;
 if(ground>.5){float e=length(w.xz*vec2(1.,1.1));if(e>2.2)discard;float sun=lit(.003),near=open(.05),a=1.-(1.-(1.-sun)*mix(.24,.62,night))*(1.-(1.-near)*mix(.16,.45,night));a*=smoothstep(2.2,1.3,e);vec3 g=PC*P.w*.16/(ld+.35);float m=max(g.r,max(g.g,g.b));m*=smoothstep(2.2,.6,e);o=vec4(vec3(.09,.06,.045)*a*(1.-night)+g*.5*smoothstep(2.2,.6,e),clamp(a+m*.35,0.,1.));return;}
 vec3 N=normalize(k);if(!gl_FrontFacing)N=-N;vec3 V=normalize(eye-w),c0=C;float r=Q.y;
 if(K>9.){vec3 e=normalize(v),t3=(sign(-e)*F.yzz.xyy-h);float t,side;vec3 n;
  if(K>10.5){float a2=dot(e.xz,e.xz)+1e-5,b2=-dot(h.xz,e.xz),c2=dot(h.xz,h.xz)-F.y*F.y;t=(-b2+sqrt(max(b2*b2-a2*c2,0.)))/a2;vec3 z=h-e*t;n=normalize(vec3(-z.x,0,-z.z));}
  else{float tx=(sign(-e.x)*F.y-h.x)/-e.x,tz=(sign(-e.z)*F.z-h.z)/-e.z;t=min(tx,tz);n=tx<tz?vec3(sign(e.x),0,0):vec3(0,0,sign(e.z));}
  float d=e.y*t;vec3 z=h-e*t;if(d>F.w){t=F.w/max(e.y,.01);n=vec3(0,1,0);d=F.w;z=h-e*t;}
  float wide=F.z>0.?F.z:F.y;vec3 g=normalize(mat3(M)*n);float l=exp(-d/wide*.75)*(.55+.45*max(dot(g,L),0.))+.04;vec3 c=C*l*1.1;
  float bar=smoothstep(.35,.2,abs(fract(z.x*9.)-.5))*smoothstep(.05,.12,d);c+=E*(n.y>.5?.35:.25+bar)*(.5+.5*smoothstep(0.,.3,d));o=vec4(tone(c),1.);return;}
 if(K>8.7&&K<9.){float q=Q.w;if(F.y>0.){if(w.y<0.)discard;float d=clamp((F.z-h.y)/F.y,0.,1.);q*=(1.-d)*(1.-d*.6)*smoothstep(.0,.55,abs(dot(N,V)))*smoothstep(-.02,.14,w.y);}else{float d=length(h.xz)/F.z;q*=exp(-d*d*3.4)-.034;}q=max(q,0.);o=vec4(pow(C,vec3(.5))*q,q*.72);return;}
 if(K>8.2&&K<9.){float n=abs(dot(N,V)),q=Q.w*smoothstep(.1,.9,n);o=vec4(C*q,q);return;}
 if(K>7.1&&K<7.3){o=vec4(tone(stone(N,V)),1.);return;}
 if(K>7.5){float y=clamp(h.y/.62,0.,1.),n=abs(dot(N,V));vec3 c=mix(vec3(1.,.95,.7),vec3(1.,.66,.16),smoothstep(.3,.95,y));c=mix(vec3(1.,.5,.08),c,smoothstep(.15,.75,n));c=mix(vec3(.3,.45,1.),c,smoothstep(.02,.2,y));float q=smoothstep(0.,.4,n)*mix(.55,.97,smoothstep(0.,.25,y));o=vec4(c*q,q);return;}
 if(K==2.){float g=noise(h*vec3(4.,.9,4.)+3.),f=noise(h*vec3(18.,1.4,18.)),q=.5+.5*sin((length(h.xz+.3)*8.+g*5.)*4.4);c0*=mix(vec3(.88,.84,.8),vec3(1.05),q*.8+f*.2);}
 else if(K==3.){float f=noise(h*vec3(4.,26.,26.)),g=noise(h*38.),b=noise(h*3.);c0*=.95+.04*f+.03*g+.04*b;}
 else if(K==4.){float g=noise(h*17.),q=noise(h*39.+5.),b=smoothstep(.6,.72,g)+.7*smoothstep(.62,.74,q);c0*=(1.-.07*b)*(.95+.08*noise(h*4.));}
 else if(K==5.){float g=hash(floor(h*46.));c0*=.92+.14*g;}
 else if(K==6.){c0*=.97+.05*noise(h*5.);}
 r=clamp(r,.05,1.);vec3 R=reflect(-V,N);float nv=max(dot(N,V),.02),nl=dot(N,L);
 float sh=nl>0.?lit(.003+.009*(1.-nl)):0.,ao=mix(1.,open(.1),smoothstep(-.6,.35,N.y)*.85);ao*=mix(.75,1.,smoothstep(-.05,.5,w.y+max(N.y,0.)*.6));
 vec3 sky=mix(vec3(.5,.475,.45),vec3(.74,.74,.74),N.y*.5+.5)*ao;vec3 glowing=PC*P.w*max(dot(N,normalize(lamp))*.6+.4,0.)/(ld+.25);
 vec3 c=c0*(1.-Q.x)*(sky+vec3(1.,.95,.87)*1.25*max(nl,0.)*sh+glowing);
 if(K==6.){c+=c0*(vec3(.1,.072,.045)*ao+vec3(1.,.62,.22)*P.w*.32/(ld*2.4+.16)*smoothstep(1.5,.2,ld));}
 vec2 b=brdf(r,nv);float so=mix(.72,1.,sh)*mix(.6,1.,ao);c+=room(R,r)*(mix(vec3(.04),c0,Q.x)*b.x+b.y)*so;
 if(Q.x>.5&&P.w>0.)c+=c0*glowing*.5;
 if(Q.z>0.){vec2 z=brdf(.12,nv);c+=room(R,.12)*(.04*z.x+z.y)*Q.z*so;}
 c+=E;if(Q.w>0.){float f=pow(1.-nv,3.);vec3 g=room(R,r>.1?r:.03);float a=clamp(Q.w+f*.5+max(g.r-.8,0.)*.24,0.,1.);o=vec4(tone(mix(C,g*.8,.45))*a,a);return;}
 o=vec4(tone(c),1.);}`;
