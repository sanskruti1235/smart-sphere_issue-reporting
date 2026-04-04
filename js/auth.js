//REGISTER
function registerUser(){
  const name=document.getElementById('reg-name').value.trim();
  const email=document.getElementById('reg-email').value.trim();
  const pass=document.getElementById('reg-pass').value;

  if(!name||!email||!pass){
    alert('Please fill all fields');
    return;
  }

  auth.createUserWithEmailAndPassword(email,pass)
    .then(function(result) {
      return result.user.updateProfile({ displayName: name });
    })
    .then(function(){
      window.location.href='report.html';
    })
    .catch(function(error){
      alert(error.message);
    });
}

//LOGIN
function loginUser(){
  const email=document.getElementById('login-email').value.trim();
  const pass=document.getElementById('login-pass').value;

  if (!email||!pass) {
    alert('Please enter email and password');
    return;
  }

  auth.signInWithEmailAndPassword(email,pass)
    .then(function(){
      window.location.href='report.html';
    })
    .catch(function(error){
      alert('Wrong email or password');
    });
}

//LOGOUT
function logoutUser() {
  auth.signOut()
    .then(function(){
      window.location.href='index.html';
    });
}

//ROUTE GUARD
auth.onAuthStateChanged(function(user){
  const page=window.location.pathname.split('/').pop();

  if(user){
    if(page==='index.html'||page==='') {
      window.location.href='report.html';
    }
  }else{
    if(page!=='index.html'&&page!=='') {
      window.location.href='index.html';
    }
  }
});