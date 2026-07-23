"use client";

import { useState } from "react";
import { CartoonAvatar, MemberAvatar } from "@/src/components/CartoonAvatar";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import { CARTOON_AVATARS, ROLES } from "@/src/data/missionData";
import { useLocalCamera } from "@/src/hooks/useLocalCamera";
import { useMission } from "@/src/hooks/useMission";
import { canRetakeSelfie } from "@/src/utils/camera";
import { RoleIcon } from "@/src/components/MissionArt";

const TEAM_NAMES = ["Click Detectives", "Digital Defenders", "Safe Surfers"];

function validFirstName(name: string) {
  return name.trim().length >= 2 && /^[\p{L}][\p{L}' -]*$/u.test(name.trim());
}

export function TeamSetupScreen() {
  const { state } = useMission();

  if (state.teamSetupPhase === "name") {
    return <TeamNameStep />;
  }

  if (state.teamSetupPhase === "ready") {
    return <TeamReadyStep />;
  }

  const index = Math.min(state.teamSetupIndex, ROLES.length - 1);
  const member = state.teamMembers[index];
  const role = ROLES[index];
  return (
    <MemberStep
      key={`${index}-${member.confirmed}`}
      index={index}
      role={role}
    />
  );
}

function MemberStep({
  index,
  role,
}: {
  index: number;
  role: (typeof ROLES)[number];
}) {
  const { state, dispatch } = useMission();
  const member = state.teamMembers[index];
  const {
    videoRef,
    status: cameraStatus,
    videoReady,
    setVideoReady,
    start: startLocalCamera,
    stop: stopLocalCamera,
    capture: captureLocalPhoto,
  } = useLocalCamera();
  const [avatarMode, setAvatarMode] = useState<"choose" | "cartoons" | "selfie">(
    member.avatar
      ? member.avatarType === "cartoon"
        ? "cartoons"
        : member.avatarType || "choose"
      : "choose",
  );
  const [showNameHint, setShowNameHint] = useState(false);
  const shownAvatarMode = cameraStatus === "off" ? "cartoons" : avatarMode;

  const nameReady = validFirstName(member.name);
  const pictureReady = Boolean(member.avatar && member.avatarType);
  const confirmReady = nameReady && pictureReady && cameraStatus !== "ready";

  const chooseCartoons = () => {
    stopLocalCamera();
    setAvatarMode("cartoons");
  };

  const startCamera = async () => {
    setAvatarMode("selfie");
    await startLocalCamera();
  };

  const capture = () => {
    const image = captureLocalPhoto();
    if (!image) return;
    dispatch({ type: "SET_TEAM_MEMBER", index, field: "avatar", value: image });
    dispatch({ type: "SET_TEAM_MEMBER", index, field: "avatarType", value: "selfie" });
    dispatch({
      type: "SET_TEAM_MEMBER",
      index,
      field: "selfieCaptures",
      value: Math.min(member.selfieCaptures + 1, 2),
    });
    setAvatarMode("selfie");
  };

  const retake = async () => {
    dispatch({ type: "SET_TEAM_MEMBER", index, field: "avatar", value: "" });
    dispatch({ type: "SET_TEAM_MEMBER", index, field: "avatarType", value: "" });
    await startCamera();
  };

  return (
    <section className="game-screen team-member-screen">
      <header className="screen-heading">
        <span className="eyebrow">Player {index + 1} of 4</span>
        <h1>You’re up!</h1>
        <p>Add a name and picture.</p>
      </header>

      <div className="screen-content">
        <div className="member-setup-layout">
          <aside
            className="assigned-role-card"
            style={{ "--role-color": role.color } as React.CSSProperties}
          >
            <span className="assigned-role-icon"><RoleIcon roleId={role.id} /></span>
            <small>Your role</small>
            <h2>{role.label}</h2>
            <p>{role.description}</p>
            <div className="role-order" aria-label={`Role ${index + 1} of 4`}>
              {ROLES.map((item, roleIndex) => (
                <i
                  key={item.id}
                  className={roleIndex === index ? "active" : roleIndex < index ? "done" : ""}
                />
              ))}
            </div>
          </aside>

          <div className="member-person-card">
            <label className="first-name-field">
              <span>First name</span>
              <input
                value={member.name}
                onChange={(event) => {
                  const value = event.target.value.replace(/[^\p{L}' -]/gu, "").slice(0, 16);
                  dispatch({ type: "SET_TEAM_MEMBER", index, field: "name", value });
                }}
                onBlur={() => setShowNameHint(Boolean(member.name) && !nameReady)}
                placeholder="Type here"
                data-testid="current-member-name"
                autoComplete="off"
                autoFocus
              />
            </label>
            {showNameHint ? <span className="name-hint">Add at least 2 letters.</span> : null}

            <div
              className="avatar-stage"
              style={{ "--role-color": role.color } as React.CSSProperties}
            >
              {cameraStatus === "ready" ? (
                <video
                  ref={videoRef}
                  className="camera-preview"
                  autoPlay
                  muted
                  playsInline
                  onLoadedData={() => setVideoReady(true)}
                  aria-label="Camera preview"
                />
              ) : pictureReady ? (
                <div className="chosen-avatar">
                  <MemberAvatar member={member} size="large" />
                  <span aria-hidden="true">✓</span>
                </div>
              ) : (
                <div className="empty-avatar" aria-hidden="true">
                  <RoleIcon roleId={role.id} />
                </div>
              )}
            </div>

            {cameraStatus === "ready" ? (
              <button
                className="capture-button"
                onClick={capture}
                disabled={!videoReady}
                data-testid="capture-selfie"
              >
                <span aria-hidden="true">●</span> Take photo
              </button>
            ) : (
              <div className="picture-actions">
                {canRetakeSelfie(member.selfieCaptures) ? (
                  <button className="photo-choice-button" onClick={retake} data-testid="retake-selfie">
                    <span aria-hidden="true">↻</span>
                    <b>Retake</b>
                  </button>
                ) : member.selfieCaptures >= 2 ? (
                  <button className="photo-choice-button is-photo-ready" disabled>
                    <span aria-hidden="true">✓</span>
                    <b>Photo ready</b>
                  </button>
                ) : (
                  <button
                    className={`photo-choice-button ${shownAvatarMode === "selfie" ? "active" : ""}`}
                    onClick={startCamera}
                    disabled={!nameReady || cameraStatus === "asking"}
                    data-testid="take-selfie"
                  >
                    <span aria-hidden="true">◉</span>
                    <b>{cameraStatus === "asking" ? "Opening…" : "Take Selfie"}</b>
                  </button>
                )}
                <button
                  className={`photo-choice-button ${shownAvatarMode === "cartoons" ? "active" : ""}`}
                  onClick={chooseCartoons}
                  disabled={!nameReady}
                  data-testid="pick-cartoon"
                >
                  <span aria-hidden="true">☺</span>
                  <b>Pick Cartoon</b>
                </button>
              </div>
            )}

            <div className="privacy-note">
              <span>🔒 Your photo stays on this device.</span>
              <details>
                <summary aria-label="Photo privacy info">i</summary>
                <p>It disappears when the mission resets.</p>
              </details>
            </div>
          </div>

          <aside className="avatar-choice-panel">
            {cameraStatus === "off" ? (
              <div className="camera-off-message" role="status">
                <span aria-hidden="true">◉</span>
                <b>Camera is off. Pick a cartoon.</b>
              </div>
            ) : null}
            {shownAvatarMode === "cartoons" ? (
              <>
                <small>Pick one</small>
                <div className="cartoon-grid" aria-label="Cartoon avatars">
                  {CARTOON_AVATARS.map((avatar) => (
                    <button
                      key={avatar.id}
                      className={member.avatar === avatar.id ? "selected" : ""}
                      onClick={() => {
                        dispatch({ type: "SET_TEAM_MEMBER", index, field: "avatar", value: avatar.id });
                        dispatch({ type: "SET_TEAM_MEMBER", index, field: "avatarType", value: "cartoon" });
                      }}
                      aria-label={`Pick ${avatar.label}`}
                      aria-pressed={member.avatar === avatar.id}
                      data-testid={`cartoon-${avatar.id}`}
                    >
                      <CartoonAvatar avatarId={avatar.id} size="medium" />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="picture-guide">
                <span aria-hidden="true">{pictureReady ? "✓" : "1"}</span>
                <b>{pictureReady ? "Picture ready!" : "Choose a picture."}</b>
                <small>Selfie or cartoon</small>
              </div>
            )}
          </aside>
        </div>
      </div>

      <footer className="screen-footer">
        <PrimaryButton
          disabled={!confirmReady}
          onClick={() => dispatch({ type: "CONFIRM_TEAM_MEMBER", index })}
          icon="✓"
        >
          Confirm {member.name.trim() || "player"}
        </PrimaryButton>
      </footer>
    </section>
  );
}

function TeamNameStep() {
  const { state, dispatch } = useMission();
  const customReady = state.teamNameMode === "custom" && state.teamName.trim().length >= 2;
  const ready = state.teamNameMode === "preset" || customReady;

  return (
    <section className="game-screen team-name-screen">
      <header className="screen-heading">
        <span className="eyebrow">All four are ready</span>
        <h1>Name your team</h1>
        <p>Pick one.</p>
      </header>
      <div className="screen-content">
        <div className="team-name-options">
          {TEAM_NAMES.map((name, index) => (
            <button
              key={name}
              className={state.teamName === name && state.teamNameMode === "preset" ? "selected" : ""}
              onClick={() => {
                dispatch({ type: "SET_FIELD", field: "teamName", value: name });
                dispatch({ type: "SET_FIELD", field: "teamNameMode", value: "preset" });
              }}
              aria-pressed={state.teamName === name && state.teamNameMode === "preset"}
              data-testid={`team-name-option-${index}`}
            >
              <span aria-hidden="true">{["🔎", "🛡", "🌊"][index]}</span>
              <b>{name}</b>
              <i aria-hidden="true">✓</i>
            </button>
          ))}
          <button
            className={state.teamNameMode === "custom" ? "selected" : ""}
            onClick={() => {
              dispatch({ type: "SET_FIELD", field: "teamName", value: "" });
              dispatch({ type: "SET_FIELD", field: "teamNameMode", value: "custom" });
            }}
            aria-pressed={state.teamNameMode === "custom"}
            data-testid="team-name-custom"
          >
            <span aria-hidden="true">✎</span>
            <b>Make Our Own</b>
            <i aria-hidden="true">✓</i>
          </button>
        </div>
        {state.teamNameMode === "custom" ? (
          <label className="custom-team-field">
            <span>Team name</span>
            <input
              value={state.teamName}
              onChange={(event) =>
                dispatch({
                  type: "SET_FIELD",
                  field: "teamName",
                  value: event.target.value.slice(0, 18),
                })
              }
              placeholder="Up to 18 letters"
              data-testid="custom-team-name"
              autoFocus
            />
            <small>{state.teamName.length}/18</small>
          </label>
        ) : null}
      </div>
      <footer className="screen-footer">
        <PrimaryButton
          disabled={!ready}
          onClick={() => dispatch({ type: "SET_FIELD", field: "teamSetupPhase", value: "ready" })}
        >
          Meet the team
        </PrimaryButton>
      </footer>
    </section>
  );
}

function TeamReadyStep() {
  const { state, dispatch } = useMission();
  return (
    <section className="game-screen team-ready-screen">
      <header className="screen-heading">
        <span className="eyebrow">Newsroom ready</span>
        <h1>{state.teamName}</h1>
        <p>Four roles. One team.</p>
      </header>
      <div className="screen-content">
        <div className="ready-team-cluster">
          {state.teamMembers.map((member, index) => {
            const role = ROLES[index];
            return (
              <div
                key={role.id}
                className="ready-team-member"
                style={{
                  "--role-color": role.color,
                  "--ready-index": index,
                } as React.CSSProperties}
              >
                <div className="ready-avatar-ring">
                  <MemberAvatar member={member} size="large" />
                </div>
                <b>{member.name}</b>
                <span><RoleIcon roleId={role.id} /> {role.shortLabel}</span>
              </div>
            );
          })}
          <div className="newsroom-signal" aria-hidden="true">✓</div>
        </div>
      </div>
      <footer className="screen-footer">
        <PrimaryButton onClick={() => dispatch({ type: "NEXT_STAGE" })} icon="✦">
          START MISSION
        </PrimaryButton>
      </footer>
    </section>
  );
}
