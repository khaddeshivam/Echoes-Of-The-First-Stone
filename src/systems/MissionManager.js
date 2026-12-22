/** Small event-driven mission state container for chapter objectives. */
export class MissionManager {
  constructor(onChange = () => {}) {
    this.onChange = onChange;
    this.missionId = null;
    this.objectiveId = null;
    this.objectiveText = '';
    this.completedObjectives = new Set();
    this.completedMissions = new Set();
  }

  startMission(missionId, objective) {
    if (this.missionId === missionId) return false;
    this.missionId = missionId;
    this.setObjective(objective.id, objective.text);
    return true;
  }

  setObjective(objectiveId, text) {
    if (!this.missionId || this.objectiveId === objectiveId) return false;
    this.objectiveId = objectiveId;
    this.objectiveText = text;
    this.onChange({ type: 'objective', missionId: this.missionId, objectiveId, text });
    return true;
  }

  completeObjective(objectiveId) {
    if (!this.missionId || this.completedObjectives.has(objectiveId)) return false;
    this.completedObjectives.add(objectiveId);
    this.onChange({ type: 'complete', missionId: this.missionId, objectiveId });
    return true;
  }

  getCurrentObjective() { return this.objectiveId; }
  isMissionActive(missionId) { return this.missionId === missionId && !this.completedMissions.has(missionId); }

  completeMission(missionId) {
    if (!this.isMissionActive(missionId)) return false;
    this.completedMissions.add(missionId);
    this.onChange({ type: 'missionComplete', missionId });
    return true;
  }

  exportState() { return { missionId: this.missionId, objectiveId: this.objectiveId, objectiveText: this.objectiveText, completedObjectives: [...this.completedObjectives], completedMissions: [...this.completedMissions] }; }

  restoreState(snapshot) {
    if (!snapshot?.missionId) return false;
    this.missionId = snapshot.missionId; this.objectiveId = snapshot.objectiveId || null; this.objectiveText = snapshot.objectiveText || '';
    this.completedObjectives = new Set(snapshot.completedObjectives || []); this.completedMissions = new Set(snapshot.completedMissions || []);
    return true;
  }
}
