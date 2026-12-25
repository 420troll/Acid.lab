import ctypes as C, re, os
os.environ['EGL_PLATFORM']='surfaceless'
os.environ['LIBGL_ALWAYS_SOFTWARE']='1'
E=C.CDLL('libEGL.so.1'); G=C.CDLL('libGLESv2.so.2')
I=C.c_int; U=C.c_uint; P=C.c_void_p; S=C.c_char_p
def f(lib,n,ret,*args):
 x=getattr(lib,n);x.restype=ret;x.argtypes=args;return x
def arr(*v):return (I*len(v))(*v)
d=f(E,'eglGetDisplay',P,P)(None);a=I();b=I()
assert f(E,'eglInitialize',U,P,C.POINTER(I),C.POINTER(I))(d,C.byref(a),C.byref(b))
assert f(E,'eglBindAPI',U,U)(0x30a0)
cfg=P();n=I()
assert f(E,'eglChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I))(d,arr(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3038),C.byref(cfg),1,C.byref(n)) and n.value
surf=f(E,'eglCreatePbufferSurface',P,P,P,C.POINTER(I))(d,cfg,arr(0x3057,64,0x3056,64,0x3038))
ctx=f(E,'eglCreateContext',P,P,P,P,C.POINTER(I))(d,cfg,None,arr(0x3098,2,0x3038))
assert f(E,'eglMakeCurrent',U,P,P,P,P)(d,surf,surf,ctx)
from pathlib import Path
root=Path(__file__).parent
def compile(kind,source):
 sh=f(G,'glCreateShader',U,U)(kind)
 p=S(source.encode())
 f(G,'glShaderSource',None,U,I,C.POINTER(S),P)(sh,1,C.byref(p),None)
 f(G,'glCompileShader',None,U)(sh)
 ok=I();f(G,'glGetShaderiv',None,U,U,C.POINTER(I))(sh,0x8b81,C.byref(ok))
 buf=C.create_string_buffer(8192);f(G,'glGetShaderInfoLog',None,U,I,P,P)(sh,8192,None,buf)
 assert ok.value,buf.value
 return sh
for filename, vpat, fpat in [
 ("index.html", r"const vert='(.*?)';", r"const frag=`(.*?)`;"),
 ("liquid-engine.js", r"const vertex=`(.*?)`;", r"const fragment=`(.*?)`;")
]:
 src=(root/filename).read_text()
 vert=re.search(vpat,src,re.S).group(1)
 frag=re.search(fpat,src,re.S).group(1)
 vs=compile(0x8b31,vert);fs=compile(0x8b30,frag)
 pr=f(G,'glCreateProgram',U)()
 for sh in (vs,fs): f(G,'glAttachShader',None,U,U)(pr,sh)
 f(G,'glLinkProgram',None,U)(pr);ok=I();f(G,'glGetProgramiv',None,U,U,C.POINTER(I))(pr,0x8b82,C.byref(ok))
 buf=C.create_string_buffer(8192);f(G,'glGetProgramInfoLog',None,U,I,P,P)(pr,8192,None,buf)
 assert ok.value,buf.value
 print('PASS: '+filename+' GLES2 shader compilation and linking, Mesa software EGL')

