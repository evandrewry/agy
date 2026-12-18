import type { JSX } from 'preact';
import type { ShadowQuality } from '@/types/game';
import type { GameSettings } from '@/types/settings';

interface PauseModalProps {
  settings: GameSettings;
  onResume: () => void;
  onRespawn: () => void;
  onReturnToMenu: () => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onResetSettings: () => void;
}

interface RangeSettingRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (nextValue: number) => void;
}

function RangeSettingRow({
  label,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
}: RangeSettingRowProps): JSX.Element {
  return (
    <label class="setting-row">
      <span>{label}</span>
      <span class="setting-control">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onInput={(event) => {
            onChange(Number(event.currentTarget.value));
          }}
        />
        <span class="setting-value">{displayValue}</span>
      </span>
    </label>
  );
}

interface ToggleSettingRowProps {
  label: string;
  checked: boolean;
  onChange: (nextChecked: boolean) => void;
}

function ToggleSettingRow({ label, checked, onChange }: ToggleSettingRowProps): JSX.Element {
  return (
    <label class="setting-row">
      <span>{label}</span>
      <span class="setting-control">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => {
            onChange(event.currentTarget.checked);
          }}
        />
      </span>
    </label>
  );
}

export function PauseModal({
  settings,
  onResume,
  onRespawn,
  onReturnToMenu,
  onUpdateSettings,
  onResetSettings,
}: PauseModalProps): JSX.Element {
  return (
    <section class="overlay-backdrop" role="dialog" aria-modal="true" aria-labelledby="pause-title">
      <div class="panel modal-card">
        <div class="modal-header">
          <h2 id="pause-title" class="modal-title">
            Paused
          </h2>
          <button class="btn btn-primary" type="button" onClick={onResume}>
            Resume
          </button>
        </div>

        <div class="modal-actions-row">
          <button class="btn" type="button" onClick={onRespawn}>
            Respawn Player
          </button>
          <button class="btn" type="button" onClick={onReturnToMenu}>
            Return to Title
          </button>
        </div>

        <div class="settings-section">
          <h3 class="settings-heading">Settings</h3>

          <RangeSettingRow
            label="Mouse Sensitivity"
            value={settings.mouseSensitivity}
            min={0.2}
            max={3.0}
            step={0.1}
            displayValue={settings.mouseSensitivity.toFixed(1)}
            onChange={(mouseSensitivity) => onUpdateSettings({ mouseSensitivity })}
          />

          <RangeSettingRow
            label="Controller Sensitivity"
            value={settings.gamepadSensitivity}
            min={0.2}
            max={3.0}
            step={0.1}
            displayValue={settings.gamepadSensitivity.toFixed(1)}
            onChange={(gamepadSensitivity) => onUpdateSettings({ gamepadSensitivity })}
          />

          <ToggleSettingRow
            label="Invert Y Axis"
            checked={settings.invertY}
            onChange={(invertY) => onUpdateSettings({ invertY })}
          />

          <RangeSettingRow
            label="Master Volume"
            value={settings.masterVolume}
            min={0}
            max={1}
            step={0.05}
            displayValue={`${Math.round(settings.masterVolume * 100)}%`}
            onChange={(masterVolume) => onUpdateSettings({ masterVolume })}
          />

          <RangeSettingRow
            label="SFX Volume"
            value={settings.sfxVolume}
            min={0}
            max={1}
            step={0.05}
            displayValue={`${Math.round(settings.sfxVolume * 100)}%`}
            onChange={(sfxVolume) => onUpdateSettings({ sfxVolume })}
          />

          <RangeSettingRow
            label="Music Volume"
            value={settings.musicVolume}
            min={0}
            max={1}
            step={0.05}
            displayValue={`${Math.round(settings.musicVolume * 100)}%`}
            onChange={(musicVolume) => onUpdateSettings({ musicVolume })}
          />

          <ToggleSettingRow
            label="Mute All Audio"
            checked={settings.muted}
            onChange={(muted) => onUpdateSettings({ muted })}
          />

          <label class="setting-row">
            <span>Shadow Quality</span>
            <span class="setting-control">
              <select
                value={settings.shadowQuality}
                onChange={(event) => {
                  onUpdateSettings({
                    shadowQuality: event.currentTarget.value as ShadowQuality,
                  });
                }}
              >
                <option value="off">Off</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </span>
          </label>

          <ToggleSettingRow
            label="Show Controls Bar"
            checked={settings.showControlsHint}
            onChange={(showControlsHint) => onUpdateSettings({ showControlsHint })}
          />

          <ToggleSettingRow
            label="Retro Resolution (360p)"
            checked={settings.retroResolution}
            onChange={(retroResolution) => onUpdateSettings({ retroResolution })}
          />

          <ToggleSettingRow
            label="Color Dithering"
            checked={settings.retroDither}
            onChange={(retroDither) => onUpdateSettings({ retroDither })}
          />

          <div class="modal-actions-row">
            <button class="btn btn-compact" type="button" onClick={onResetSettings}>
              Reset Defaults
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
