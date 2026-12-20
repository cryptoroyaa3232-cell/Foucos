import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  FolderPlus,
  Laptop,
  Lock,
  Pencil,
  Plus,
  ShieldAlert,
  Smartphone,
  Terminal,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { useFocusSync } from '../context/FocusSyncContext';
import {
  FocusCard,
  FocusEmptyState,
  FocusSecondaryTopBar,
  FocusStatusBadge,
} from '../components/FocusPrimitives';
import { formatDuration } from '../i18n/strings';
import { CommandStatus, DevicePlatform, TamperSeverity } from '../types/models';

export const DevicesScreen: React.FC = () => {
  const {
    strings,
    isFa,
    goBack,
    setActiveTab,
    pushToast,
    devices,
    deviceGroups,
    commands,
    tamperEvents,
    apps,
    pairDevice,
    createDeviceGroup,
    renameDevice,
    toggleLockDevice,
    blockAppOnDevice,
    removeDevice,
    acknowledgeCommand,
  } = useFocusSync();

  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [showPairModal, setShowPairModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [renameTargetId, setRenameTargetId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [blockTargetDeviceId, setBlockTargetDeviceId] = useState<string | null>(null);
  const [blockPackageId, setBlockPackageId] = useState(apps[0]?.packageId ?? '');

  const [newName, setNewName] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newPlatform, setNewPlatform] = useState<DevicePlatform>(DevicePlatform.ANDROID);
  const [newGroupId, setNewGroupId] = useState(deviceGroups[0]?.id ?? '');
  const [groupName, setGroupName] = useState('');

  const filteredDevices =
    selectedGroupId === 'all'
      ? devices
      : devices.filter((d) => d.groupId === selectedGroupId);

  const handleCopyPairingCode = (code: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => undefined);
    }
    pushToast(
      isFa ? `کد اتصال ${code} کپی شد` : `Pairing code ${code} copied`,
      'success',
    );
  };

  return (
    <div className="space-y-6">
      <FocusSecondaryTopBar
        title={strings.devicesTitle}
        onBack={goBack}
        isFa={isFa}
        trailing={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGroupModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--fs-border)] bg-[var(--fs-surface)] fs-elevated text-xs font-semibold text-[var(--fs-text-primary)] hover:border-[#2F7CF6]/40 active:scale-95 transition-all whitespace-nowrap"
            >
              <FolderPlus className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span className="hidden sm:inline">{strings.addGroup}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPairModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0D9488] text-white text-xs font-bold shadow-sm hover:opacity-95 active:scale-95 transition-all whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{strings.pairDevice}</span>
            </button>
          </div>
        }
      />

      {/* Rounded Group Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedGroupId('all')}
          className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 active:scale-95 transition-all ${
            selectedGroupId === 'all'
              ? 'bg-[#2F7CF6] text-white shadow-sm'
              : 'bg-[var(--fs-surface)] border border-[var(--fs-border)] text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)]'
          }`}
        >
          {strings.allGroups}
        </button>
        {deviceGroups.map((g) => {
          const active = selectedGroupId === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGroupId(g.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 active:scale-95 transition-all ${
                active
                  ? 'bg-[#2F7CF6] text-white shadow-sm'
                  : 'bg-[var(--fs-surface)] border border-[var(--fs-border)] text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)]'
              }`}
            >
              {g.name}
            </button>
          );
        })}
      </div>

      {/* Devices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredDevices.map((d) => {
          const Icon =
            d.platform === DevicePlatform.WINDOWS || d.platform === DevicePlatform.WEB
              ? Laptop
              : Smartphone;
          return (
            <FocusCard key={d.id} className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRenameTargetId(d.id);
                    setRenameValue(d.deviceName);
                  }}
                  className="flex items-center gap-3 min-w-0 text-start active:scale-[0.98] transition-transform"
                >
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm text-white ${
                      d.locked
                        ? 'bg-gradient-to-br from-[#E11D48] to-[#F43F5E]'
                        : d.status === 'ONLINE'
                          ? 'bg-gradient-to-br from-[#2563EB] to-[#0D9488]'
                          : 'bg-slate-400 dark:bg-slate-600'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-base font-bold text-[var(--fs-text-primary)] truncate">
                      {d.deviceName}
                    </div>
                    <div className="text-xs text-[var(--fs-text-tertiary)] truncate">
                      {d.model} · {strings.policyVersionLabel}
                      {d.policyVersion}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLockDevice(d.id)}
                  className="active:scale-95 transition-transform shrink-0"
                >
                  <FocusStatusBadge
                    label={
                      d.locked
                        ? strings.locked
                        : d.status === 'ONLINE'
                          ? strings.online
                          : strings.offline
                    }
                    tone={d.locked ? 'danger' : d.status === 'ONLINE' ? 'online' : 'neutral'}
                  />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => handleCopyPairingCode(d.pairingCode)}
                  className="p-3 rounded-2xl bg-[#E8F1FF]/70 dark:bg-[#1A2942]/70 border border-[#2F7CF6]/15 hover:border-[#2F7CF6]/45 text-start active:scale-[0.97] transition-all group"
                >
                  <div className="flex items-center justify-between text-[var(--fs-text-tertiary)]">
                    <span>{strings.pairingCodeLabel}</span>
                    <Copy className="w-3.5 h-3.5 text-[#2F7CF6] opacity-70 group-hover:opacity-100" />
                  </div>
                  <div className="font-bold font-mono text-sm text-[#2F7CF6] dark:text-[#5B9BFF] tabular-nums mt-0.5">
                    {d.pairingCode}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className="p-3 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-border)] hover:border-[#0D9488]/45 text-start active:scale-[0.97] transition-all"
                >
                  <div className="text-[var(--fs-text-tertiary)]">{strings.usedToday}</div>
                  <div className="font-bold text-sm text-[var(--fs-text-primary)] tabular-nums mt-0.5">
                    {formatDuration(d.todayUsageMinutes, strings)}
                  </div>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => toggleLockDevice(d.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold active:scale-95 transition-all ${
                    d.locked
                      ? 'bg-[#10B981]/14 text-[#059669] dark:text-[#34D399]'
                      : 'bg-amber-500/14 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {d.locked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>{d.locked ? strings.unlockDevice : strings.lockDevice}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBlockTargetDeviceId(d.id);
                    setBlockPackageId(apps[0]?.packageId ?? '');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--fs-bg-alt)] text-[var(--fs-text-primary)] hover:bg-[#E8F1FF] dark:hover:bg-[#1A2942] text-xs font-semibold active:scale-95 transition-all"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-[#E11D48]" />
                  <span>{strings.blockAppRemotely}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRenameTargetId(d.id);
                    setRenameValue(d.deviceName);
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--fs-bg-alt)] text-[var(--fs-text-secondary)] hover:text-[#2F7CF6] active:scale-90 transition-all"
                  aria-label={strings.renameDevice}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                {d.role !== 'PRIMARY' && (
                  <button
                    type="button"
                    onClick={() => removeDevice(d.id)}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--fs-danger)]/10 text-[var(--fs-danger)] hover:bg-[var(--fs-danger)]/20 active:scale-90 transition-all ms-auto"
                    aria-label={strings.removeDevice}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </FocusCard>
          );
        })}
      </div>

      {/* Command Log & Tamper Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <FocusCard className="p-5 sm:p-6">
          <h2 className="text-sm font-bold text-[var(--fs-text-primary)] pb-3 border-b border-[var(--fs-divider)] flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-[#2F7CF6]/12 text-[#2F7CF6] flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </span>
            <span>{strings.commandLogTitle}</span>
          </h2>
          {commands.length === 0 ? (
            <FocusEmptyState icon={<Terminal className="w-5 h-5" />} title={strings.noCommandsYet} />
          ) : (
            <div className="space-y-2 mt-3">
              {commands.slice(0, 6).map((cmd) => {
                const isPending = cmd.status === CommandStatus.PENDING;
                return (
                  <div
                    key={cmd.id}
                    onClick={isPending ? () => acknowledgeCommand(cmd.id) : undefined}
                    role={isPending ? 'button' : undefined}
                    tabIndex={isPending ? 0 : undefined}
                    onKeyDown={
                      isPending
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              acknowledgeCommand(cmd.id);
                            }
                          }
                        : undefined
                    }
                    className={`p-3 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-border)] flex items-start justify-between gap-3 ${
                      isPending ? 'fs-touchable' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--fs-text-primary)]">
                        {cmd.commandType}
                      </div>
                      <div className="text-xs text-[var(--fs-text-secondary)] truncate mt-0.5">
                        {cmd.payload}
                      </div>
                      <div
                        className="text-[11px] text-[var(--fs-text-tertiary)] font-mono mt-1"
                        title={
                          isFa
                            ? 'شناسه کنترلی محلی (غیررمزنگاری‌شده — امضای دیجیتال نیست)'
                            : 'Local integrity checksum ID (non-cryptographic)'
                        }
                      >
                        {isFa ? 'شناسه کنترلی:' : 'Checksum:'} {cmd.signatureHash}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <FocusStatusBadge
                        label={cmd.status}
                        tone={cmd.status === CommandStatus.EXECUTED ? 'online' : 'warning'}
                      />
                      {isPending && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            acknowledgeCommand(cmd.id);
                          }}
                          className="text-[11px] font-bold text-[#2F7CF6] hover:underline inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>ACK</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </FocusCard>

        <FocusCard className="p-5 sm:p-6">
          <h2 className="text-sm font-bold text-[var(--fs-text-primary)] pb-3 border-b border-[var(--fs-divider)] flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-amber-500/14 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <span>{strings.tamperLogTitle}</span>
          </h2>
          {tamperEvents.length === 0 ? (
            <FocusEmptyState
              icon={<ShieldAlert className="w-5 h-5" />}
              title={strings.noTamperEvents}
            />
          ) : (
            <div className="space-y-2 mt-3">
              {tamperEvents.slice(0, 6).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => pushToast(`${ev.eventType}: ${ev.detail}`, 'warning')}
                  className="w-full p-3 rounded-2xl bg-[var(--fs-bg)] border border-[var(--fs-border)] fs-touchable flex items-start justify-between gap-3 text-start"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--fs-text-primary)]">
                      {ev.eventType}
                    </div>
                    <p className="text-xs text-[var(--fs-text-secondary)] mt-0.5 leading-relaxed">
                      {ev.detail}
                    </p>
                  </div>
                  <FocusStatusBadge
                    label={ev.severity}
                    tone={
                      ev.severity === TamperSeverity.CRITICAL
                        ? 'danger'
                        : ev.severity === TamperSeverity.WARNING
                          ? 'warning'
                          : 'neutral'
                    }
                  />
                </button>
              ))}
            </div>
          )}
        </FocusCard>
      </div>

      {/* Pair Device Modal */}
      {showPairModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            className="w-full max-w-md rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              pairDevice(newName, newModel, newPlatform, newGroupId);
              setNewName('');
              setNewModel('');
              setShowPairModal(false);
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--fs-text-primary)]">
                {strings.pairDevice}
              </h3>
              <button
                type="button"
                onClick={() => setShowPairModal(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--fs-bg-alt)] active:scale-90 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={strings.deviceNameLabel}
              className="w-full px-4 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm"
            />
            <input
              type="text"
              value={newModel}
              onChange={(e) => setNewModel(e.target.value)}
              placeholder={strings.deviceModelLabel}
              className="w-full px-4 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value as DevicePlatform)}
                className="px-3.5 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm"
              >
                {Object.values(DevicePlatform).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                value={newGroupId}
                onChange={(e) => setNewGroupId(e.target.value)}
                className="px-3.5 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm"
              >
                {deviceGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowPairModal(false)}
                className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold active:scale-95 transition-all"
              >
                {strings.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-[#2F7CF6] text-white text-sm font-bold shadow-sm active:scale-95 transition-all"
              >
                {strings.confirm}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Group Modal */}
      {showGroupModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            className="w-full max-w-sm rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              createDeviceGroup(groupName);
              setGroupName('');
              setShowGroupModal(false);
            }}
          >
            <h3 className="text-base font-bold text-[var(--fs-text-primary)]">{strings.addGroup}</h3>
            <input
              type="text"
              required
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder={isFa ? 'مثلاً تبلت خانواده' : 'e.g. Study Tablets'}
              className="w-full px-4 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm"
            />
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowGroupModal(false)}
                className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold active:scale-95 transition-all"
              >
                {strings.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-[#2F7CF6] text-white text-sm font-bold shadow-sm active:scale-95 transition-all"
              >
                {strings.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Modal */}
      {renameTargetId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            className="w-full max-w-sm rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              renameDevice(renameTargetId, renameValue);
              setRenameTargetId(null);
            }}
          >
            <h3 className="text-base font-bold text-[var(--fs-text-primary)]">
              {strings.renameDevice}
            </h3>
            <input
              type="text"
              required
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm"
            />
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setRenameTargetId(null)}
                className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold active:scale-95 transition-all"
              >
                {strings.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-[#2F7CF6] text-white text-sm font-bold shadow-sm active:scale-95 transition-all"
              >
                {strings.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Block App Modal */}
      {blockTargetDeviceId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            className="w-full max-w-sm rounded-[28px] bg-[var(--fs-surface)] border border-[var(--fs-border)] p-6 shadow-2xl space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              blockAppOnDevice(blockTargetDeviceId, blockPackageId);
              setBlockTargetDeviceId(null);
            }}
          >
            <h3 className="text-base font-bold text-[var(--fs-text-primary)]">
              {strings.blockAppRemotely}
            </h3>
            <select
              value={blockPackageId}
              onChange={(e) => setBlockPackageId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[var(--fs-border)] bg-[var(--fs-bg)] text-sm"
            >
              {apps.map((a) => (
                <option key={a.packageId} value={a.packageId}>
                  {a.label} ({a.packageId})
                </option>
              ))}
            </select>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setBlockTargetDeviceId(null)}
                className="flex-1 py-2.5 rounded-full border border-[var(--fs-border)] text-sm font-semibold active:scale-95 transition-all"
              >
                {strings.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-[var(--fs-danger)] text-white text-sm font-bold shadow-sm active:scale-95 transition-all"
              >
                {strings.confirm}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
