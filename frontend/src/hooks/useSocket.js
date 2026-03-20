import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import config from '../constants/config';
import { ChatState } from '../context/ChatProvider';

const useSocket = () => {
    const { user } = ChatState();
    const socket = useRef(null);

    useEffect(() => {
        if (user && !socket.current) {
            socket.current = io(config.SOCKET_URL, {
                transports: ['websocket'],
                reconnection: true,
                query: { userId: user._id },
            });

            socket.current.emit("setup", user);

            socket.current.on("connected", () => {
                console.log("Socket Connected for user:", user.username);
            });
        }

        return () => {
            if (socket.current) {
                socket.current.disconnect();
                socket.current = null;
            }
        };
    }, [user]);

    return socket.current;
};

export default useSocket;
