package cn.jiegeng.sixtrial;
import android.app.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import android.content.*;
import android.net.*;
import java.net.*;
import java.util.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.concurrent.*;
import org.json.*;

public class MainActivity extends Activity {
 WebView web;
 RoomServer hub;
 String home="file:///android_asset/index.html";
 private boolean isCloudPage(Uri url) {
  return HostedGame.HOST != null && "https".equals(url.getScheme())
      && HostedGame.HOST.equals(url.getHost()) && url.getUserInfo() == null
      && (url.getPort() == -1 || url.getPort() == 443);
 }
 @Override public void onCreate(Bundle saved){
  super.onCreate(saved);
  getWindow().setStatusBarColor(0xff153c36);getWindow().setNavigationBarColor(0xff153c36);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  web=new WebView(this);setContentView(web);
  WebSettings cfg=web.getSettings();cfg.setJavaScriptEnabled(true);cfg.setDomStorageEnabled(true);
  cfg.setUserAgentString(cfg.getUserAgentString()+" JieGengMobile/1.0");
  cfg.setAllowFileAccess(true);cfg.setAllowContentAccess(false);cfg.setAllowUniversalAccessFromFileURLs(false);
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
    String u=req.getUrl().toString();
    if(u.equals("jiegeng://menu")){
     if(home.equals(v.getUrl()))menu();
     return true;
    }
    return !(u.equals(home)||u.startsWith("http://127.0.0.1:8765/")||isCloudPage(req.getUrl()));
   }
  });
  web.loadUrl(home);
 }
 void menu(){
  String[] localOptions={"开启 Wi-Fi 联机入口","加入朋友的同网入口","返回单机排练"};
  String[] onlineOptions={"异地联机","开启 Wi-Fi 联机入口","加入朋友的同网入口","返回单机排练"};
  boolean cloudEnabled=HostedGame.HOST!=null;
  new AlertDialog.Builder(this).setTitle("接梗 · 手机联机").setItems(cloudEnabled?onlineOptions:localOptions,(d,index)->{
   if(cloudEnabled&&index==0){openCloud();return;}
   int i=cloudEnabled?index-1:index;
   if(i==0){
    new AlertDialog.Builder(this).setTitle("仅在可信 Wi-Fi 下开启").setMessage("启动后，同网设备能加载试玩素材和房间服务。请保持本机在前台，退出应用即关闭入口。任何一部手机都可以创建游戏房间。").setPositiveButton("开启",(x,y)->startServer()).setNegativeButton("取消",null).show();
   }else if(i==1){
    EditText ed=new EditText(this);ed.setHint("192.168.1.12:8765");ed.setSingleLine(true);
    new AlertDialog.Builder(this).setTitle("输入朋友分享的地址").setView(ed).setPositiveButton("在浏览器打开",(x,y)->{
     String u=ed.getText().toString().trim();if(!u.contains("://"))u="http://"+u;
     Uri link=Uri.parse(u);if(("http".equals(link.getScheme())||"https".equals(link.getScheme()))&&link.getHost()!=null){
      try{startActivity(new Intent(Intent.ACTION_VIEW,link));}catch(Exception e){toast("请将地址复制到浏览器。");}
     }else toast("地址格式不正确");
    }).setNegativeButton("取消",null).show();
   }else web.loadUrl(home);
  }).show();
 }
 void openCloud(){
  EditText input=new EditText(this);
  input.setHint("https://…/play/…");
  input.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);
  AlertDialog dialog=new AlertDialog.Builder(this).setTitle("粘贴异地联机邀请")
      .setView(input).setPositiveButton("进入",null).setNegativeButton("取消",null)
      .setNeutralButton("打开上次入口",(d,i)->web.loadUrl("https://"+HostedGame.HOST+"/app")).create();
  dialog.setOnShowListener(event->dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(button->{
   String raw=input.getText().toString().trim();
   java.util.regex.Matcher address=java.util.regex.Pattern.compile("https://[^\\s]+").matcher(raw);
   Uri link=Uri.parse(address.find()?address.group():raw);
   String path=link.getPath();
   if(!isCloudPage(link)||path==null||!path.matches("/play/[0-9a-f]{48}")){
    input.setError("请粘贴《接梗》的完整异地邀请链接");
    return;
   }
   dialog.dismiss();
   web.loadUrl(link.toString());
  }));
  dialog.show();
 }
 void startServer(){
  new Thread(()->{try{
   if(hub==null){hub=new RoomServer(this);hub.start();}
   String address=RoomServer.addresses();
   runOnUiThread(()->{ web.loadUrl("http://127.0.0.1:8765/"); showAddress(address);});
  }catch(Exception e){runOnUiThread(()->toast("无法开启入口，请检查网络或端口占用。"));}}).start();
 }
 void showAddress(String address){
  new AlertDialog.Builder(this).setTitle("请朋友用浏览器打开").setMessage(address+"\n\n六人连同一 Wi-Fi，任意玩家开房。入口手机要始终留在本页面。按返回键可再次查看地址。").setPositiveButton("知道了",null).setNeutralButton("复制地址",(d,i)->{
   ClipboardManager cb=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);cb.setPrimaryClip(ClipData.newPlainText("接梗",address));toast("已复制");
  }).show();
 }
 void toast(String t){Toast.makeText(this,t,Toast.LENGTH_LONG).show();}
 @Override public void onBackPressed(){
  AlertDialog.Builder b=new AlertDialog.Builder(this).setTitle("离开接梗？").setMessage("退出会清空本机排练、私聊和临时数据。如果本机提供联机入口，整桌的连接也会中断。").setPositiveButton("退出",(d,i)->finish()).setNegativeButton("继续游戏",null);
  if(hub!=null)b.setNeutralButton("查看地址",(d,i)->showAddress(hub.address));
  b.show();
 }
 @Override public void onDestroy(){if(hub!=null)hub.stopServer();web.destroy();super.onDestroy();}
}

// 只监听用户主动开启的局域网入口。每次启动仅一桌，信令队列不接受游戏指令。
class RoomServer extends Thread {
 final android.content.res.AssetManager assets;
 final ServerSocket server;
 final String address;
 final ThreadPoolExecutor pool=new ThreadPoolExecutor(4,12,20,TimeUnit.SECONDS,new ArrayBlockingQueue<Runnable>(48));
 final SecureRandom random=new SecureRandom();
 Player[] party=new Player[6];
 String code="";
 int host=0,epoch=1;boolean quick=false,started=false;
 static class Player{
  String name,gen=UUID.randomUUID().toString(),token=UUID.randomUUID().toString();
  String pk;boolean rtc;
  long last=System.currentTimeMillis();int rev=-1;boolean ready;
  JSONArray signals=new JSONArray();boolean live(){return System.currentTimeMillis()-last<9500;}
 }
 RoomServer(Context ctx)throws Exception{assets=ctx.getAssets();address=addresses();server=new ServerSocket(8765);}
 static String addresses()throws Exception{
  StringBuilder ips=new StringBuilder();
  for(NetworkInterface net:Collections.list(NetworkInterface.getNetworkInterfaces()))if(net.isUp()&&!net.isLoopback())
   for(InetAddress a:Collections.list(net.getInetAddresses()))if(a instanceof Inet4Address&&a.isSiteLocalAddress())ips.append("http://").append(a.getHostAddress()).append(":8765/\n");
  return ips.length()>0?ips.toString().trim():"尚未连接 Wi-Fi，请接入后重试。";
 }
 public void run(){
  while(!server.isClosed())try{Socket s=server.accept();try{pool.execute(()->process(s));}catch(RejectedExecutionException e){s.close();}}catch(Exception e){if(server.isClosed())return;}
 }
 void stopServer(){try{server.close();}catch(Exception e){}pool.shutdownNow();}
 JSONObject error(String s)throws Exception{return new JSONObject().put("error",s);}
 synchronized JSONObject api(JSONObject b)throws Exception{
  String op=b.optString("op");if(!b.optString("pk").matches("[A-Za-z0-9+/]{43}="))return error("设备密钥无效");
  if(op.equals("create")||op.equals("join")){
   if(op.equals("create")){
    if(!code.isEmpty())for(Player p:party)if(p!=null&&p.live())return error("此入口已有一桌游戏。请加入，或退出应用重新开桌。");
    code=String.valueOf(100000+random.nextInt(900000));party=new Player[6];host=0;epoch=1;started=false;quick=b.optBoolean("quick");
   }
   if(!op.equals("create")&&(code.isEmpty()||!code.equals(b.optString("code"))))return error("房间码不正确");
   if(started)return error("已经开演，请用原来的浏览器回座。");
   for(int i=0;i<6;i++)if(party[i]==null||i!=host&&System.currentTimeMillis()-party[i].last>60000){
    Player p=party[i]=new Player();p.pk=b.optString("pk");p.rtc=b.optBoolean("rtc");String n=b.optString("name","同学");p.name=n.substring(0,Math.min(n.length(),12));
    return new JSONObject().put("id",i).put("token",p.token).put("code",code);
   }
   return error("六个座位都有人了。");
  }
  int id=b.optInt("id",-1);if(id<0||id>=6||!code.equals(b.optString("code"))||party[id]==null||!party[id].token.equals(b.optString("token")))return error("座位已失效，请重新入场。");
  Player me=party[id];me.last=System.currentTimeMillis();
  if(op.equals("resume")){me.pk=b.optString("pk");me.rtc=b.optBoolean("rtc");me.gen=UUID.randomUUID().toString();me.signals=new JSONArray();me.rev=-1;}
  if(op.equals("leave")&&!started){party[id]=null;if(host==id){code="";party=new Player[6];}return new JSONObject();}
  if(op.equals("ready")&&!started)me.ready=b.optBoolean("ready");
  if(op.equals("start")&&id==host){boolean all=true;for(Player p:party)all&=p!=null&&p.ready&&p.live();if(all)started=true;}
  if(op.equals("signal")){
   int to=b.optInt("to",-1);String kind=b.optString("kind");
   if(to>=0&&to<6&&party[to]!=null&&party[to].gen.equals(b.optString("gen"))&&kind.matches("offer|answer|candidate|retry|fallback|box")&&party[to].signals.length()<200)
    party[to].signals.put(new JSONObject().put("from",id).put("gen",me.gen).put("kind",kind).put("value",b.opt("value")));
   return new JSONObject().put("ok",true);
  }
  if(epoch==b.optInt("epoch",-1))me.rev=b.optInt("rev",-1);
  if(started&&(!party[host].live()||id==host&&op.matches("transfer|recover"))){
   int next=-1;
   for(int i=0;i<6;i++)if(i!=host&&party[i]!=null&&party[i].live()&&party[i].rev>=0&&party[i].rev>=party[host].rev&&(next<0||party[i].rev>party[next].rev))next=i;
   if(next>=0){host=next;epoch++;for(Player p:party)if(p!=null)p.rev=-1;}
  }
  JSONArray people=new JSONArray();
  for(Player p:party)people.put(p==null?JSONObject.NULL:new JSONObject().put("name",p.name).put("pk",p.pk).put("rtc",p.rtc).put("ready",p.ready).put("gen",p.gen).put("rev",p.rev).put("live",p.live()));
  JSONArray q=me.signals;me.signals=new JSONArray();
  return new JSONObject().put("lan",address.startsWith("http")?address.split("\n")[0]+"/":"").put("quick",quick).put("host",host).put("epoch",epoch).put("started",started).put("people",people).put("signals",q).put("ice",new JSONArray());
 }
 void process(Socket socket){
  try(Socket s=socket){
   s.setSoTimeout(5000);BufferedInputStream in=new BufferedInputStream(s.getInputStream());
   ByteArrayOutputStream head=new ByteArrayOutputStream();int end=0;
   while(head.size()<10000){int ch=in.read();if(ch<0)return;head.write(ch);end=(end<<8)|ch;if(end==0x0d0a0d0a)break;}
   String[] lines=head.toString("ISO-8859-1").split("\r\n");String[] req=lines[0].split(" ");if(req.length<2)return;
   String name=req[1].split("\\?")[0],mime="application/json",origin="",hostHeader="",ctype="";int len=0;byte[] body;
   for(String h:lines){int ix=h.indexOf(':');if(ix<0)continue;String k=h.substring(0,ix).toLowerCase(Locale.US),v=h.substring(ix+1).trim();
    if(k.equals("content-length"))len=Integer.parseInt(v);if(k.equals("host"))hostHeader=v;if(k.equals("origin"))origin=v;if(k.equals("content-type"))ctype=v;}
   if(name.equals("/api")&&req[0].equals("POST")){
    if(len<1||len>50000||!ctype.startsWith("application/json")||!origin.isEmpty()&&!origin.equals("http://"+hostHeader))return;
    byte[] data=new byte[len];new DataInputStream(in).readFully(data);body=api(new JSONObject(new String(data,StandardCharsets.UTF_8))).toString().getBytes(StandardCharsets.UTF_8);
   }else{
    if(name.equals("/"))name="/index.html";
    if(!req[0].equals("GET")||!name.matches("/(index\\.html|style\\.css|(ui|game|story|net|qr|nacl)\\.js|art/[0-5]\\.(jpg|png))")){s.getOutputStream().write("HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".getBytes());return;}
    mime=name.endsWith(".html")?"text/html":name.endsWith(".css")?"text/css":name.endsWith(".js")?"text/javascript":name.endsWith(".jpg")?"image/jpeg":"image/png";
    try(InputStream f=assets.open(name.substring(1));ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] buf=new byte[16384];int n;while((n=f.read(buf))!=-1)out.write(buf,0,n);body=out.toByteArray();}
   }
   OutputStream o=s.getOutputStream();o.write(("HTTP/1.1 200 OK\r\nContent-Type: "+mime+"; charset=utf-8\r\nConnection: close\r\nX-Frame-Options: DENY\r\nCache-Control: "+(mime.startsWith("image")?"max-age=86400":"no-store")+"\r\nContent-Length: "+body.length+"\r\n\r\n").getBytes(StandardCharsets.US_ASCII));o.write(body);o.flush();
  }catch(Exception ignored){}
 }
}
