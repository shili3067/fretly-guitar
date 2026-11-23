const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('fretlyDesktop', {
  platform: process.platform,
  toggleFullscreen: () => ipcRenderer.invoke('window:toggle-fullscreen'),
  setFullscreen: value => ipcRenderer.invoke('window:set-fullscreen', value),
  overview: recipes => ipcRenderer.invoke('library:overview', recipes),
  saveRecipes: recipes => ipcRenderer.invoke('library:save-recipes', recipes),
  exportLibrary: guitar => ipcRenderer.invoke('library:export', guitar),
  importLibrary: guitar => ipcRenderer.invoke('library:import', guitar),
  claimMilestone: hours => ipcRenderer.invoke('library:claim-milestone', hours),
  addSkillSession: entry => ipcRenderer.invoke('library:skill-session', entry),
  openLibrary: () => ipcRenderer.invoke('library:open'),
  moveLibrary: () => ipcRenderer.invoke('library:move'),
  choosePhotos: () => ipcRenderer.invoke('library:photos'),
});
