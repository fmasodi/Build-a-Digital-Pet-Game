const { useEffect, useState } = React;

enum PetAction {
  EAT = "EAT",
  PLAY = "PLAY",
  SLEEP = "SLEEP",
}

enum PetMood {
  HAPPY = "Happy",
  EXCITED = "Excited",
  CONTENT = "Content",
  SAD = "Sad",
  TIRED = "Tired",
  SICK = "Sick",
  HUNGRY = "Hungry",
}

const moodEmoji: Record<PetMood, string> = {
  [PetMood.HAPPY]: "🐱",
  [PetMood.EXCITED]: "😻",
  [PetMood.CONTENT]: "😸",
  [PetMood.SAD]: "😿",
  [PetMood.TIRED]: "😴",
  [PetMood.SICK]: "🤒",
  [PetMood.HUNGRY]: "🥺",
};

type PetStats = {
  hunger: number;
  energy: number;
  happiness: number;
};

const initialStats: PetStats = {
  hunger: 0,
  energy: 100,
  happiness: 100,
};

const actionChanges: Record<PetAction, PetStats> = {
  [PetAction.EAT]: { hunger: -25, energy: 10, happiness: 0 },
  [PetAction.PLAY]: { hunger: 0, energy: -20, happiness: 15 },
  [PetAction.SLEEP]: { hunger: 10, energy: 25, happiness: 0 },
};

const idleChanges: PetStats = {
  hunger: 5,
  energy: 5,
  happiness: -5,
};

const idleIntervalMs = 10_000;

function clamp(value: number): number {
  return Math.min(100, Math.max(0, value));
}

function updateStats(stats: PetStats, change: PetStats): PetStats {
  return {
    hunger: clamp(stats.hunger + change.hunger),
    energy: clamp(stats.energy + change.energy),
    happiness: clamp(stats.happiness + change.happiness),
  };
}

function getMood({ hunger, energy, happiness }: PetStats): PetMood {
  if (hunger > 70) return PetMood.HUNGRY;
  if (energy < 30) return PetMood.TIRED;
  if (happiness < 30) return PetMood.SAD;
  if (happiness > 80 && energy > 70) return PetMood.EXCITED;
  if (happiness > 60) return PetMood.HAPPY;
  return PetMood.CONTENT;
}

type StatProps = {
  label: string;
  value: number;
  reverseColor?: boolean;
};

function Stat({ label, value, reverseColor = false }: StatProps) {
  const wellBeing = reverseColor ? 100 - value : value;
  const color = wellBeing >= 70 ? "high" : wellBeing >= 40 ? "medium" : "low";

  return (
    <div className="stat stat-bar">
      <div className="stat-header">
        <span className="stat-name">{label}</span>
        <span className="stat-value">{value}</span>
      </div>

      <div className="stat-progress" aria-hidden="true">
        <div
          className={`stat-fill ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export const PetGame = () => {
  const [petName, setPetName] = useState("");
  const [stats, setStats] = useState<PetStats>(initialStats);
  const [nameError, setNameError] = useState("");

  useEffect(() => {
    if (!petName) return;

    const timer = setInterval(() => {
      setStats((previous) => updateStats(previous, idleChanges));
    }, idleIntervalMs);

    return () => clearInterval(timer);
  }, [petName]);

  function startGame(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("pet-name") ?? "").trim();

    if (!name) {
      setNameError("Please enter a name for your pet.");
      return;
    }

    setNameError("");
    setPetName(name);
  }

  function careForPet(action: PetAction): void {
    setStats((previous) => updateStats(previous, actionChanges[action]));
  }

  const mood = getMood(stats);

  return (
    <main>
      <header>
        <h1>Digital Pet Game</h1>
      </header>

      {!petName ? (
        <section className="base-container info-panel">
          <form className="start-questions" onSubmit={startGame}>
            <label htmlFor="pet-name">What would you like to name your pet?</label>

            <input
              id="pet-name"
              name="pet-name"
              type="text"
              placeholder="e.g. Mochi"
              autoComplete="off"
              required
              aria-describedby={nameError ? "name-error" : undefined}
              onInput={() => setNameError("")}
            />

            {nameError && <p id="name-error" role="alert">{nameError}</p>}

            <button id="set-name-btn" type="submit">
              Start Game
            </button>
          </form>
        </section>
      ) : (
        <>
          <section className="base-container game-container" aria-label="Your pet">
            <div className="pet-sprite" aria-hidden="true">
              {moodEmoji[mood]}
            </div>

            <h2 className="pet-name">{petName}</h2>
            <p aria-live="polite">Mood: {mood}</p>

            <div className="pet-buttons">
              <button
                id="eat-action"
                className="pet-button"
                type="button"
                onClick={() => careForPet(PetAction.EAT)}
              >
                Eat
              </button>

              <button
                id="play-action"
                className="pet-button"
                type="button"
                onClick={() => careForPet(PetAction.PLAY)}
              >
                Play
              </button>

              <button
                id="sleep-action"
                className="pet-button"
                type="button"
                onClick={() => careForPet(PetAction.SLEEP)}
              >
                Sleep
              </button>
            </div>
          </section>

          <section className="stats-grid" aria-label="Pet stats">
            <Stat label="Hunger" value={stats.hunger} reverseColor />
            <Stat label="Energy" value={stats.energy} />
            <Stat label="Happiness" value={stats.happiness} />
          </section>
        </>
      )}
    </main>
  );
};
