import { useState } from "react";

import NotificationContext from "./notificationContext";

function NotificationProvider({
  children,
}) {
  const [
    notifications,
    setNotifications,
  ] = useState([]);

  const addNotification = (
    notification
  ) => {
    setNotifications((prev) => [
      notification,
      ...prev,
    ]);
  };

  const clearNotifications =
    () => {
      setNotifications([]);
    };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        clearNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export default NotificationProvider;