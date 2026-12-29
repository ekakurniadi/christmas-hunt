import {T,rand,tex,v,group,PI} from './engine.js'

export function sky(scene){
 const sky=new T.Mesh(new T.SphereGeometry(95,48,32),new T.ShaderMaterial({
  uniforms:{alps:{value:tex.alps},moon:{value:tex.moon}},
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D alps;uniform sampler2D moon;
   varying vec3 dir;
   void main(){
    vec3 d=normalize(dir);
    float az=atan(d.x,-d.z),ay=asin(d.y);
    vec3 c=texture2D(alps,vec2(0.51+az/3.141593,.423+ay*.88)).rgb;
    c=mix(c,vec3(.002,.008,.044),smoothstep(.45,.9,ay));
    vec3 light=normalize(vec3(.233,.348,-1.));
    float dist=length(d-light);
    vec2 coord=vec2(dot(d,normalize(cross(light,vec3(0.,1.,0.)))),dot(d,normalize(cross(light,cross(vec3(0.,1.,0.),light)))));
    c+=vec3(.4,.67,1.)*(.31*exp(-dist*15.)+.064*exp(-dist*4.));
    if(dist<.103)c+=texture2D(moon,coord/.202+.5).rgb*vec3(1.,1.04,1.19);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 }))
 sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky)
 const count=5600,geo=new T.BufferGeometry(),arr=new Float32Array(count*3)
 for(let i=0;i<count;i++){arr[i*3]=(rand()-.5)*27;arr[i*3+1]=rand()*16;arr[i*3+2]=(rand()-.5)*27}
 geo.setAttribute('position',new T.BufferAttribute(arr,3))
 const u={clock:{value:0},pixels:{value:700},at:{value:new T.Vector2()}}
 const snow=new T.Points(geo,new T.ShaderMaterial({
 uniforms:u,transparent:true,depthWrite:false,
 vertexShader:`uniform float clock,pixels;uniform vec2 at;varying float opacity;
 void main(){
  float sp=fract(position.y*513.27);
  vec3 p=position;
  p.y=mod(position.y-clock*(.81+sp*.71),16.);
  p.xz=mod(p.xz-at+13.5+vec2(.54*sin(clock*.88+position.y)+clock*.37,.28*cos(clock*1.32+position.x)),27.)-13.5;
  vec4 view=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*view;
  float z=-view.z;
  gl_PointSize=clamp(pixels*(.009+sp*.027)/max(.15,z),1.,12.);
  opacity=(.66+.4*sp)*smoothstep(.15,1.,z)*(1.-smoothstep(9.,15.,z));
 }`,
 fragmentShader:`varying float opacity;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.96,.986,1.,(1.-smoothstep(.25,1.,d))*opacity);}`
 }))
 scene.add(snow);snow.renderOrder=6;snow.frustumCulled=false
 return (cam,q,origin,t,x,z,h,light)=>{
  sky.position.copy(cam.position);sky.quaternion.copy(q)
  snow.position.copy(origin);snow.quaternion.copy(q)
  u.clock.value=t;u.pixels.value=h;u.at.value.set(x,z)
  snow.visible=light
 }
}
