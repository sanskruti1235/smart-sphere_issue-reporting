//Global variables
let photoDataURL=null;
let lat=null;
let lng=null;
let mapObj=null;

//AI CLASSIFICATION
const aiRules={
  'Pothole':{dept:'Roads & Transport',priority:'High'},
  'Streetlight':{dept:'Electricity Dept',priority:'Medium'},
  'Water Leak':{dept:'Water Supply',priority:'High'},
  'Garbage':{dept:'Sanitation',priority:'Medium'},
  'Sewage':{dept:'Drainage Dept',priority:'High'},
  'Other':{dept:'General Admin',priority:'Low'},
};

function runAI(){
  const type=document.getElementById('issue-type').value;
  const desc=document.getElementById('issue-desc').value.toLowerCase();
  let result=aiRules[type]||aiRules['Other'];
  if(desc.includes('water')||desc.includes('leak'))result=aiRules['Water Leak'];
  if(desc.includes('road')||desc.includes('pothole'))result=aiRules['Pothole'];
  if(desc.includes('light')||desc.includes('dark'))result=aiRules['Streetlight'];
  if(desc.includes('garbage')||desc.includes('waste'))result=aiRules['Garbage'];
  document.getElementById('ai-dept').textContent=result.dept;
  document.getElementById('ai-priority').textContent=result.priority;
  document.getElementById('ai-result').style.display='block';
  return result;
}

//PHOTO PREVIEW
function previewPhoto(event){
  const file=event.target.files[0];
  if(!file) return;

  const reader=new FileReader();
  reader.onload=function(e){
    photoDataURL=e.target.result;
    const img=document.getElementById('photo-preview');
    img.src=photoDataURL;
    img.style.display='block';
  };
  reader.readAsDataURL(file);
}

//GPS LOCATION
function getLocation() {
  if(!navigator.geolocation){
    alert('GPS not supported on this browser');
    return;
  }
  document.getElementById('location-text').value='Detecting...';

  navigator.geolocation.getCurrentPosition(
    function(position){
      lat=position.coords.latitude;
      lng=position.coords.longitude;

      document.getElementById('location-text').value =
        lat.toFixed(5)+', '+lng.toFixed(5);

      const mapEl=document.getElementById('map');
      mapEl.style.display='block';

      if(mapObj){mapObj.remove(); mapObj = null;}

      mapObj=L.map('map').setView([lat,lng],15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapObj);
      L.marker([lat,lng]).addTo(mapObj).bindPopup('Issue is here').openPopup();
    },
    function(){
      alert('Could not get location. Allow GPS in browser.');
      document.getElementById('location-text').value='';
    }
  );
}

//SUBMIT TO FIREBASE
function submitReport(){
  const type=document.getElementById('issue-type').value;
  const desc=document.getElementById('issue-desc').value.trim();

  if(!type){alert('Please select a category'); return; }
  if(!desc){alert('Please add a description');  return; }

  const ai=runAI();
  const user=auth.currentUser;

  const complaint={
    type:type,
    description:desc,
    department:ai.dept,
    priority:ai.priority,
    status:'Pending',
    photo:photoDataURL || null,
    lat:lat,
    lng:lng,
    location:document.getElementById('location-text').value,
    submittedBy:user.displayName,
    userEmail:user.email,
    userId:user.uid,
    date:new Date().toISOString(),
  };

  db.collection('complaints').add(complaint)
    .then(function(){
      alert('Report submitted successfully!');
      window.location.href='dashboard.html';
    })
    .catch(function(error){
      alert('Error saving report: '+error.message);
    });
}