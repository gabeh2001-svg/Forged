import http.server,os,sys
import tempfile
ROOT=os.environ['SRV']+'/live'
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self,p):
        p=p.split('?')[0]
        return os.path.join(os.path.realpath(ROOT),p.lstrip('/')) if p!='/' else os.path.join(os.path.realpath(ROOT),'index.html')
    def end_headers(self):
        self.send_header('Cache-Control','no-cache');super().end_headers()
    def log_message(self,*a):pass
http.server.ThreadingHTTPServer(('127.0.0.1',8123),H).serve_forever()
