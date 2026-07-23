#!/bin/bash
# Start both client and server simultaneously

echo "Starting Resume Builder..."
echo ""

# Start backend server in background
echo "▶ Starting backend on port 3000..."
cd server && npm run server &
SERVER_PID=$!

# Go back and start frontend
cd ../client
echo "▶ Starting frontend on port 5174..."
npm run dev &
CLIENT_PID=$!

echo ""
echo "✅ Both servers are running!"
echo "   Backend:  http://localhost:3000"
echo "   Frontend: http://localhost:5174"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for either process to exit
wait $SERVER_PID $CLIENT_PID
