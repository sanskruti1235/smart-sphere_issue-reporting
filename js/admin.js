// Global — stores all complaints so filter can reuse them
let allComplaints=[];
let adminMap=null;

//LOAD ALL COMPLAINTS
function loadAllComplaints() {
  db.collection('complaints')
    .orderBy('date','desc')
    .onSnapshot(function(snapshot){

      allComplaints=[];
      snapshot.docs.forEach(function(doc){
        allComplaints.push({id:doc.id,...doc.data() });
      });

      updateStats(allComplaints);
      renderTable(allComplaints);
    });
}

//STATS CARDS
function updateStats(complaints){
  document.getElementById('stat-total').textContent=complaints.length;
  document.getElementById('stat-pending').textContent=complaints.filter(function(c){return c.status==='Pending';}).length;
  document.getElementById('stat-progress').textContent=complaints.filter(function(c){return c.status==='In Progress';}).length;
  document.getElementById('stat-resolved').textContent=complaints.filter(function(c){return c.status==='Resolved';}).length;
}

//RENDER TABLE
function renderTable(complaints){
  const tbody=document.getElementById('table-body');

  if(complaints.length===0){
    tbody.innerHTML='<tr><td colspan="7">No complaints found</td></tr>';
    return;
  }

  tbody.innerHTML=complaints.map(function(c) {
    const date=new Date(c.date).toLocaleDateString('en-IN');
    const badgeClass=c.priority==='High'?'badge-high':c.priority==='Medium'?'badge-medium':'badge-low';
    return `
      <tr>
        <td>${c.type}</td>
        <td>${c.description}</td>
        <td>${c.submittedBy}</td>
        <td><span class="badge${badgeClass}">${c.priority}</span></td>
        <td>${c.department}</td>
        <td>
          <select onchange="updateStatus('${c.id}',this.value)">
            <option ${c.status==='Pending'?'selected':''}>Pending</option>
            <option ${c.status==='In Progress'?'selected':''}>In Progress</option>
            <option ${c.status==='Resolved'?'selected':''}>Resolved</option>
          </select>
        </td>
        <td>${date}</td>
      </tr>
    `;
  }).join('');
}

//UPDATE STATUS
function updateStatus(complaintId,newStatus) {
  db.collection('complaints')
    .doc(complaintId)
    .update({status:newStatus })
    .then(function(){
      alert('Status updated to: '+newStatus);
    })
    .catch(function(error){
      alert('Error: '+error.message);
    });
}

//SEARCH AND FILTER
function filterComplaints() {
  const search=document.getElementById('search-input').value.toLowerCase();
  const status=document.getElementById('filter-status').value;
  const priority=document.getElementById('filter-priority').value;

  const filtered=allComplaints.filter(function(c) {
    const matchSearch=!search||c.type.toLowerCase().includes(search)||c.description.toLowerCase().includes(search);

    const matchStatus=!status||c.status=== status;
    const matchPriority=!priority||c.priority===priority;

    return matchSearch && matchStatus && matchPriority;
  });

  renderTable(filtered);
}

//MAP VIEW
function showMap(){
  const mapEl=document.getElementById('admin-map');
  mapEl.style.display='block';

  if (adminMap){adminMap.remove();adminMap=null; }

  adminMap=L.map('admin-map').setView([23.2599, 77.4126], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png')
   .addTo(adminMap);

  allComplaints
    .filter(function(c){return c.lat && c.lng;})
    .forEach(function(c){
      L.marker([c.lat,c.lng])
       .addTo(adminMap)
       .bindPopup(
         `<b>${c.type}</b><br>
          ${c.description}<br>
          Status:${c.status}<br>
          Priority:${c.priority}`
       );
    });
}

//START
loadAllComplaints();