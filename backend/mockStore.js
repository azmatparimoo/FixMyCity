// Clean Data Store - Starts empty and populates exclusively when real data is created
let issues = [];

module.exports = {
  getIssues: () => issues,
  addIssue: (newIssue) => {
    issues.unshift(newIssue);
    return newIssue;
  },
  updateIssueStatus: (id, status, historyEntry) => {
    const issue = issues.find((i) => i._id === id);
    if (issue) {
      issue.status = status;
      if (!issue.statusHistory) issue.statusHistory = [];
      issue.statusHistory.push(historyEntry);
      issue.updatedAt = new Date();
    }
    return issue;
  },
  deleteIssue: (id) => {
    const idx = issues.findIndex((i) => i._id === id);
    if (idx !== -1) {
      issues.splice(idx, 1);
      return true;
    }
    return false;
  }
};
