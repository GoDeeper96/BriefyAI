const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getSources: () => ipcRenderer.invoke('get-sources'),

  transcribeAudio: (audioBuffer, profileId, mimeType) => ipcRenderer.invoke('transcribe-audio', audioBuffer, profileId, mimeType),
  getAllJobs: () => ipcRenderer.invoke('get-all-jobs'),
  getJobText: (jobId) => ipcRenderer.invoke('get-job-text', jobId),
  retryJob: (jobId) => ipcRenderer.invoke('retry-job', jobId),
  renameJob: (jobId, fileName) => ipcRenderer.invoke('rename-job', jobId, fileName),
  deleteJob: (jobId) => ipcRenderer.invoke('delete-job', jobId),
  onJobUpdate: (callback) => ipcRenderer.on('job-update', (_event, data) => callback(data)),
  onApiReady: (cb) => ipcRenderer.on('api-ready', (_e) => cb()),

  getRecordingsDir: () => ipcRenderer.invoke('get-recordings-dir'),
  pickRecordingsDir: () => ipcRenderer.invoke('pick-recordings-dir'),
  openRecordingsFolder: () => ipcRenderer.invoke('open-recordings-folder'),
  openLogFile: () => ipcRenderer.invoke('open-log-file'),
  getLogPath: () => ipcRenderer.invoke('get-log-path'),
  saveTranscript: (text) => ipcRenderer.invoke('save-transcript', text),
  loadTranscriptFile: () => ipcRenderer.invoke('load-transcript-file'),
  importRecording: () => ipcRenderer.invoke('import-recording'),

  chatMessage: (transcript, history, message) => ipcRenderer.invoke('chat-message', transcript, history, message),
  generateInsights: (transcript, context, jobId) => ipcRenderer.invoke('generate-insights', transcript, context, jobId),
  generateMeetingAct: (transcript, context, actaTemplate) => ipcRenderer.invoke('generate-meeting-act', transcript, context, actaTemplate),
  downloadWord: (actaData) => ipcRenderer.invoke('download-word', actaData),

  mondayGetBoards: () => ipcRenderer.invoke('monday-get-boards'),
  mondayGetItems: (boardId) => ipcRenderer.invoke('monday-get-items', boardId),
  mondayGetColumns: (boardId) => ipcRenderer.invoke('monday-get-columns', boardId),
  mondayPublish: (boardId, itemId, columnId, actaData) => ipcRenderer.invoke('monday-publish', boardId, itemId, columnId, actaData),
  mondayGetProjects: () => ipcRenderer.invoke('monday-get-projects'),
  mondayPublishActa: (itemId, actaData) => ipcRenderer.invoke('monday-publish-acta', itemId, actaData),
  mondayBoardDetails: (boardId) => ipcRenderer.invoke('monday-board-details', boardId),
  mondayTestConnection: () => ipcRenderer.invoke('monday-test-connection'),

  pickVertexCredentials: () => ipcRenderer.invoke('pick-vertex-credentials'),
  clearVertexCredentials: () => ipcRenderer.invoke('clear-vertex-credentials'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),

  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (data) => ipcRenderer.invoke('save-settings', data),
  settingsStatus: () => ipcRenderer.invoke('settings-status'),

  getReviewStatus: () => ipcRenderer.invoke('get-review-status'),
  markReviewTriggered: () => ipcRenderer.invoke('mark-review-triggered'),
  submitReview: (stars, text) => ipcRenderer.invoke('submit-review', stars, text),

  getProfiles: () => ipcRenderer.invoke('get-profiles'),
  saveProfile: (profile) => ipcRenderer.invoke('save-profile', profile),
  deleteProfile: (profileId) => ipcRenderer.invoke('delete-profile', profileId),
  exportProfiles: () => ipcRenderer.invoke('export-profiles'),
  importProfiles: () => ipcRenderer.invoke('import-profiles'),
  setDefaultProfile: (profileId) => ipcRenderer.invoke('set-default-profile', profileId),
})
