let io = null;

export const setIO = (socketInstance) => {
  io = socketInstance;
};

export const getIO = () => {
  return io;
};