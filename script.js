let currentLat = null;
let currentLng = null;

const map = L.map('map').setView([36.3504, 127.3845], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: 'OpenStreetMap'
}).addTo(map);

let marker;

function getLocation() {

  if (!navigator.geolocation) {
    alert('위치 기능을 지원하지 않습니다.');
    return;
  }

  navigator.geolocation.getCurrentPosition(position => {

    currentLat = position.coords.latitude;
    currentLng = position.coords.longitude;

    document.getElementById('locationText').innerText =
      `위도: ${currentLat.toFixed(5)}, 경도: ${currentLng.toFixed(5)}`;

    map.setView([currentLat, currentLng], 16);

    if (marker) {
      map.removeLayer(marker);
    }

    marker = L.marker([currentLat, currentLng])
      .addTo(map)
      .bindPopup('분실물 발견 위치')
      .openPopup();

  });
}

function uploadItem() {

  const itemName = document.getElementById('itemName').value;
  const category = document.getElementById('category').value;
  const contact = document.getElementById('contact').value;
  const file = document.getElementById('imageInput').files[0];

  if (!itemName || !category || !contact || !file || !currentLat) {
    alert('모든 정보를 입력해주세요!');
    return;
  }

  const reader = new FileReader();

  reader.onload = function(e) {

    const item = {
      id: Date.now(),
      itemName,
      category,
      contact,
      image: e.target.result,
      lat: currentLat,
      lng: currentLng,
      chats: []
    };

    let items = JSON.parse(localStorage.getItem('lostItems')) || [];

    items.push(item);

    localStorage.setItem('lostItems', JSON.stringify(items));

    displayItems();
  };

  reader.readAsDataURL(file);
}

function displayItems() {

  const container = document.getElementById('itemsContainer');

  container.innerHTML = '';

  const items = JSON.parse(localStorage.getItem('lostItems')) || [];

  items.forEach(item => {

    let chatHTML = '';

    item.chats.forEach(chat => {
      chatHTML += `<div class="chat-message">${chat}</div>`;
    });

    const card = document.createElement('div');

    card.classList.add('item-card');

    card.innerHTML = `
      <img src="${item.image}">

      <h3>${item.itemName}</h3>

      <p><strong>카테고리:</strong> ${item.category}</p>

      <p><strong>연락:</strong> ${item.contact}</p>

      <p><strong>위치:</strong></p>

      <iframe
        width="100%"
        height="200"
        src="https://maps.google.com/maps?q=${item.lat},${item.lng}&z=15&output=embed">
      </iframe>

      <div class="chat-box">

        <h4>💬 채팅</h4>

        <div class="chat-messages">
          ${chatHTML}
        </div>

        <div class="chat-input">
          <input type="text" id="chat-${item.id}" placeholder="메시지 입력">
          <button onclick="sendMessage(${item.id})">전송</button>
        </div>

      </div>
    `;

    container.appendChild(card);

  });
}

function sendMessage(id) {

  const input = document.getElementById(`chat-${id}`);

  const message = input.value;

  if (!message) return;

  let items = JSON.parse(localStorage.getItem('lostItems')) || [];

  items = items.map(item => {

    if (item.id === id) {
      item.chats.push(message);
    }

    return item;
  });

  localStorage.setItem('lostItems', JSON.stringify(items));

  displayItems();
}

window.onload = displayItems;
