import { Elysia } from "elysia";

// Create a simple chat room manager
class ChatRoom {
  private rooms: Map<string, Set<WebSocket>> = new Map();
  private userNames: Map<WebSocket, string> = new Map();
  
  addUser(room: string, ws: WebSocket, userName: string) {
    if (!this.rooms.has(room)) {
      this.rooms.set(room, new Set());
    }
    
    this.rooms.get(room)?.add(ws);
    this.userNames.set(ws, userName);
  }
  
  removeUser(room: string, ws: WebSocket) {
    const roomUsers = this.rooms.get(room);
    if (roomUsers) {
      roomUsers.delete(ws);
      this.userNames.delete(ws);
      
      // Clean up empty rooms
      if (roomUsers.size === 0) {
        this.rooms.delete(room);
      }
    }
  }
  
  broadcast(room: string, message: any, sender?: WebSocket) {
    const roomUsers = this.rooms.get(room);
    if (roomUsers) {
      const messageStr = typeof message === 'string' ? message : JSON.stringify(message);
      
      for (const client of roomUsers) {
        if (client !== sender && client.readyState === WebSocket.OPEN) {
          client.send(messageStr);
        }
      }
    }
  }
  
  getRoomMembers(room: string): string[] {
    const roomUsers = this.rooms.get(room);
    if (!roomUsers) return [];
    
    return Array.from(roomUsers)
      .filter(ws => ws.readyState === WebSocket.OPEN)
      .map(ws => this.userNames.get(ws) || 'Anonymous')
      .filter(name => name !== undefined) as string[];
  }
}

const chatRoom = new ChatRoom();

// Create Elysia app with WebSocket support
const app = new Elysia()
  .ws('/ws', {
    open(ws) {
      console.log('WebSocket connection opened');
      ws.send(JSON.stringify({ type: 'connected', message: 'Connected to server' }));
    },
    
    message(ws, message) {
      try {
        // Parse the incoming message
        const parsedMessage = JSON.parse(message.toString());
        
        switch (parsedMessage.type) {
          case 'join':
            // Join a chat room
            if (parsedMessage.room && parsedMessage.userName) {
              chatRoom.addUser(parsedMessage.room, ws, parsedMessage.userName);
              
              ws.send(JSON.stringify({
                type: 'joined',
                room: parsedMessage.room,
                userName: parsedMessage.userName,
                members: chatRoom.getRoomMembers(parsedMessage.room)
              }));
              
              // Notify others in the room
              chatRoom.broadcast(parsedMessage.room, {
                type: 'user_joined',
                userName: parsedMessage.userName,
                message: `${parsedMessage.userName} joined the room`
              }, ws);
            }
            break;
            
          case 'chat':
            // Send chat message to room
            if (parsedMessage.room && parsedMessage.message) {
              const userName = chatRoom.userNames.get(ws) || 'Anonymous';
              
              chatRoom.broadcast(parsedMessage.room, {
                type: 'chat',
                userName,
                message: parsedMessage.message,
                timestamp: new Date().toISOString()
              }, ws);
            }
            break;
            
          case 'ping':
            // Respond to ping
            ws.send(JSON.stringify({ type: 'pong' }));
            break;
            
          default:
            ws.send(JSON.stringify({ 
              type: 'error', 
              message: `Unknown message type: ${parsedMessage.type}` 
            }));
        }
      } catch (error) {
        // Handle malformed JSON
        ws.send(JSON.stringify({ 
          type: 'error', 
          message: 'Invalid JSON format' 
        }));
      }
    },
    
    close(ws) {
      // Find which room this user was in and remove them
      for (const [room, users] of chatRoom.rooms) {
        if (users.has(ws)) {
          const userName = chatRoom.userNames.get(ws) || 'Anonymous';
          
          // Notify others in the room
          chatRoom.broadcast(room, {
            type: 'user_left',
            userName,
            message: `${userName} left the room`
          }, ws);
          
          chatRoom.removeUser(room, ws);
          break;
        }
      }
      
      console.log('WebSocket connection closed');
    },
    
    error(ws, error) {
      console.error('WebSocket error:', error);
    }
  })
  // Regular HTTP endpoint to provide a simple UI for testing
  .get("/", () => `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Elysia WebSocket Chat</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            #messages { border: 1px solid #ccc; height: 300px; overflow-y: scroll; padding: 10px; margin: 10px 0; }
            .message { margin: 5px 0; padding: 5px; }
            .system { color: #888; font-style: italic; }
            .user { color: #007bff; }
            input, button { padding: 8px; margin: 5px; }
        </style>
    </head>
    <body>
        <h1>🦊 Elysia WebSocket Chat</h1>
        <div>
            <input type="text" id="userName" placeholder="Enter your name">
            <input type="text" id="roomName" placeholder="Enter room name" value="general">
            <button onclick="connect()">Join Room</button>
        </div>
        <div id="messages"></div>
        <div>
            <input type="text" id="messageInput" placeholder="Type your message..." disabled>
            <button onclick="sendMessage()" disabled>Send</button>
        </div>
        
        <script>
            let ws;
            let currentRoom = '';
            let currentUserName = '';
            
            function connect() {
                const userName = document.getElementById('userName').value.trim();
                const roomName = document.getElementById('roomName').value.trim();
                
                if (!userName) {
                    alert('Please enter your name');
                    return;
                }
                
                if (!roomName) {
                    alert('Please enter a room name');
                    return;
                }
                
                currentRoom = roomName;
                currentUserName = userName;
                
                // Close existing connection if any
                if (ws) {
                    ws.close();
                }
                
                // Create WebSocket connection
                const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
                ws = new WebSocket(protocol + '//' + window.location.host + '/ws');
                
                ws.onopen = function(event) {
                    console.log('Connected to WebSocket');
                    
                    // Join the room
                    ws.send(JSON.stringify({
                        type: 'join',
                        room: currentRoom,
                        userName: currentUserName
                    }));
                    
                    // Enable message input
                    document.getElementById('messageInput').disabled = false;
                    document.querySelector('button[onclick="sendMessage()"]').disabled = false;
                };
                
                ws.onmessage = function(event) {
                    const data = JSON.parse(event.data);
                    const messagesDiv = document.getElementById('messages');
                    
                    let messageElement = document.createElement('div');
                    messageElement.classList.add('message');
                    
                    switch (data.type) {
                        case 'connected':
                            messageElement.classList.add('system');
                            messageElement.textContent = data.message;
                            break;
                            
                        case 'joined':
                            messageElement.classList.add('system');
                            messageElement.textContent = \`Joined room "\${data.room}" as \${data.userName}. Members: \${data.members.join(', ')}\`;
                            currentRoom = data.room;
                            break;
                            
                        case 'user_joined':
                            messageElement.classList.add('system');
                            messageElement.textContent = data.message;
                            break;
                            
                        case 'user_left':
                            messageElement.classList.add('system');
                            messageElement.textContent = data.message;
                            break;
                            
                        case 'chat':
                            messageElement.classList.add('user');
                            messageElement.innerHTML = \`<strong>\${data.userName}:</strong> \${data.message}\`;
                            break;
                            
                        case 'pong':
                            console.log('Received pong');
                            break;
                            
                        case 'error':
                            messageElement.classList.add('system');
                            messageElement.style.color = 'red';
                            messageElement.textContent = 'Error: ' + data.message;
                            break;
                            
                        default:
                            messageElement.textContent = 'Unknown message: ' + JSON.stringify(data);
                    }
                    
                    messagesDiv.appendChild(messageElement);
                    messagesDiv.scrollTop = messagesDiv.scrollHeight;
                };
                
                ws.onclose = function(event) {
                    console.log('WebSocket connection closed');
                    document.getElementById('messageInput').disabled = true;
                    document.querySelector('button[onclick="sendMessage()"]').disabled = true;
                    
                    const messagesDiv = document.getElementById('messages');
                    let messageElement = document.createElement('div');
                    messageElement.classList.add('message', 'system');
                    messageElement.textContent = 'Disconnected from server';
                    messageElement.style.color = 'red';
                    messagesDiv.appendChild(messageElement);
                };
                
                ws.onerror = function(error) {
                    console.error('WebSocket error:', error);
                };
            }
            
            function sendMessage() {
                const input = document.getElementById('messageInput');
                const message = input.value.trim();
                
                if (message && ws && ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({
                        type: 'chat',
                        room: currentRoom,
                        message: message
                    }));
                    
                    input.value = '';
                }
            }
            
            // Allow sending message with Enter key
            document.getElementById('messageInput').addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    sendMessage();
                }
            });
        </script>
    </body>
    </html>
  `)
  // Endpoint to get room info
  .get("/rooms/:name", ({ params }) => {
    const members = chatRoom.getRoomMembers(params.name);
    
    return {
      room: params.name,
      members,
      memberCount: members.length
    };
  });

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3012, // Using a different port to avoid conflict
  fetch: app.fetch,
  websocket: true // Enable WebSocket support
});

console.log(`🦊 Elysia WebSocket Example is running at http://localhost:${server.port}`);
console.log("Visit the homepage to use the WebSocket chat interface:");
console.log(`- http://localhost:${server.port}/`);
console.log("Or connect directly via WebSocket:");
console.log(`- ws://localhost:${server.port}/ws`);

// Export the app for testing purposes
export default app;