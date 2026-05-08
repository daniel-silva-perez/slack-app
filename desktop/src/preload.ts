import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  notification: (title: string, body: string) => ipcRenderer.invoke('notification', title, body),
  setBadge: (count: number) => ipcRenderer.invoke('set-badge', count),
  platform: process.platform,
});
