
  
    const typeConfigs = {
      'ph-user':['alice@example.com','raiden.codes','you@company.com','login.me'],
      'ph-pass':['your secret','8+ character pass','use a phrase']
    }

    function Typewriter(el, words, speed=20, pause=1100){
      this.el = el; this.words = words; this.speed = speed; this.pause = pause; this.idx = 0; this.pos = 0; this.deleting = false; this.cursor = document.createElement('span');
      this.cursor.className = 'typewriter-cursor'; this.el.appendChild(this.cursor);
      this.loop = null; this.start();
    }
    Typewriter.prototype.tick = function(){
      const w = this.words[this.idx];
      if(!this.deleting){
        this.el.firstChild && this.el.firstChild.remove();
        const text = w.slice(0,this.pos+1);
        this.el.insertAdjacentText('afterbegin', text);
        this.pos++;
        if(this.pos === w.length){ this.deleting = true; clearTimeout(this.loop); this.loop = setTimeout(()=>this.tick(), this.pause); return }
      } else {
        const text = this.words[this.idx].slice(0,this.pos-1);
        this.el.firstChild && this.el.firstChild.remove();
        this.el.insertAdjacentText('afterbegin', text);
        this.pos--;
        if(this.pos === 0){ this.deleting = false; this.idx = (this.idx+1) % this.words.length }
      }
      const delta = this.deleting? this.speed/2 : this.speed + Math.random()*30;
      this.loop = setTimeout(()=>this.tick(), delta);
    }
    Typewriter.prototype.start = function(){ this.tick(); }

    document.querySelectorAll('.placeholder-layer').forEach(el=>{
      const id = el.id;
      const cfg = typeConfigs[id]||['type here'];
      new Typewriter(el, cfg);
    });

    const form = document.getElementById('form');
    const user = document.getElementById('user');
    const pass = document.getElementById('pass');
    const errUser = document.getElementById('err-user');
    const errPass = document.getElementById('err-pass');
    const submitBtn = document.getElementById('submitBtn');
    const success = document.getElementById('success');

    function validateEmailOrUser(v){
      if(!v) return 'Required';
      const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
      if(v.includes('@') && !emailRx.test(v)) return 'Invalid email';
      if(v.length < 3) return 'Too short';
      return '';
    }
    function validatePass(v){
      if(!v) return 'Required';
      if(v.length < 8) return 'Password must be 8+ characters';
      const score = [/[A-Z]/,/[a-z]/,/[0-9]/,/[^A-Za-z0-9]/].reduce((s,rx)=>s+(rx.test(v)?1:0),0);
      if(score < 2) return 'Use numbers & letters for stronger password';
      return '';
    }

    function updateState(){
      const uErr = validateEmailOrUser(user.value.trim());
      const pErr = validatePass(pass.value);
      errUser.textContent = uErr; errPass.textContent = pErr;
      submitBtn.disabled = !!(uErr || pErr);
    }

    user.addEventListener('input', updateState);
    pass.addEventListener('input', updateState);
    window.addEventListener('load', updateState);

    form.addEventListener('submit',(e)=>{
      e.preventDefault(); updateState();
      if(submitBtn.disabled) return;
      submitBtn.disabled = true; submitBtn.textContent = 'Signing in...';

      setTimeout(()=>{
        success.classList.add('active');
        submitBtn.textContent = 'Signed in';
        document.getElementById('card').style.boxShadow = '0 18px 60px rgba(2,6,23,0.6)';

        setTimeout(()=>{
          success.classList.remove('active');
          submitBtn.textContent = 'Sign in'; submitBtn.disabled = false;
        },1800);
      },900);
    });

    function adaptCardTone(){
      const t = (Date.now()/1000) % (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bg-duration')) || 20);
      const lightPhase = t > (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bg-duration'))||20)/3 && t < (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bg-duration'))||20)*0.8;
      const card = document.getElementById('card');
      if(lightPhase) { card.classList.add('light'); card.classList.remove('dark'); }
      else { card.classList.add('dark'); card.classList.remove('light'); }
    }
    setInterval(adaptCardTone,220);

    user.addEventListener('focus',()=>{document.getElementById('emailHint').textContent='we\'ll never share your email';});
    user.addEventListener('blur',()=>{document.getElementById('emailHint').textContent='';});

    pass.addEventListener('keydown',(e)=>{ if(e.key === 'Enter'){ form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})); } });

    window.addEventListener('beforeunload',()=>{ pass.value=''; });

  