var posts=["2026/11/03/gsh/","2025/02/07/hello-world/","2026/12/04/zhs-brush-rust开发回顾/","2025/03/06/大学老师-究竟在干嘛？/","2026/07/11/love001/","2026/02/03/斐讯N1折腾记/","2026/02/23/斐讯N1再折腾/","2025/10/25/教育资源分布不公导致的问题/","2025/08/21/黄杨钿甜事件我的看法/","2025/02/07/第一篇博客/"];function toRandomPost(){
    pjax.loadUrl('/'+posts[Math.floor(Math.random() * posts.length)]);
  };