const chat = document.getElementById('chat');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const locationButton = document.getElementById('locationButton');
const status = document.getElementById('status');

let socket;

// Подключаемся к серверу
function connect() {
    socket = new WebSocket('wss://echo.websocket.org/');
    
    socket.onopen = function() {
        status.textContent = 'Подключено';
        addMessage('Соединение установлено', 'server');
    };
    
    socket.onmessage = function(event) {
        // Показываем ответ от сервера только для обычных сообщений
        // Для геолокации ответ не показываем
        if (!event.data.includes('openstreetmap')) {
            addMessage(event.data, 'server');
        }
    };
    
    socket.onclose = function() {
        status.textContent = 'Отключено';
    };
    
    socket.onerror = function() {
        status.textContent = 'Ошибка подключения';
    };
}

// Добавляем сообщение в чат
function addMessage(text, type) {
    const message = document.createElement('div');
    message.className = `message ${type}`;
    
    if (type === 'location') {
        message.innerHTML = text;
    } else {
        message.textContent = text;
    }
    
    chat.appendChild(message);
    chat.scrollTop = chat.scrollHeight;
}

// Отправляем сообщение
function sendMessage() {
    const message = messageInput.value.trim();
    
    if (!message) return;
    
    addMessage(message, 'user');
    socket.send(message);
    messageInput.value = '';
}

// Получаем геолокацию
function getLocation() {
    if (!navigator.geolocation) {
        addMessage('Геолокация не поддерживается вашим браузером', 'server');
        return;
    }
    
    addMessage('Определение местоположения...', 'server');
    
    navigator.geolocation.getCurrentPosition(
        function(position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            
            // Создаем ссылку на OpenStreetMap
            const mapUrl = `https://www.openstreetmap.org/#map=18/${latitude}/${longitude}`;
            const locationMessage = `Моя геолокация: <a href="${mapUrl}" target="_blank">Открыть карту</a> (широта: ${latitude.toFixed(6)}, долгота: ${longitude.toFixed(6)})`;
            
            addMessage(locationMessage, 'location');
            
            // Отправляем данные на сервер, но ответ не показываем
            
        },
        function(error) {
            let errorMessage = 'Не удалось определить местоположение';
            
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Доступ к геолокации запрещен';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Информация о местоположении недоступна';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Время ожидания геолокации истекло';
                    break;
            }
            
            addMessage(errorMessage, 'server');
        }
    );
}

// Обработчики событий
sendButton.addEventListener('click', sendMessage);
locationButton.addEventListener('click', getLocation);

messageInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') sendMessage();
});

// Запускаем чат
connect();