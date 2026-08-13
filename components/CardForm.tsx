"use client";

import { useState, useCallback } from "react";

interface CardFormProps {
  activeTab: "frame" | "card";
  name: string;
  tagline: string;
  title: string;
  skills: string[];
  onNameChange: (v: string) => void;
  onTaglineChange: (v: string) => void;
  onTitleChange: (v: string) => void;
  onSkillsChange: (v: string[]) => void;
}

export default function CardForm({
  activeTab,
  name,
  tagline,
  title,
  skills,
  onNameChange,
  onTaglineChange,
  onTitleChange,
  onSkillsChange,
}: CardFormProps) {
  const [skillInput, setSkillInput] = useState("");

  const addSkill = useCallback(() => {
    const trimmed = skillInput.trim();
    if (trimmed && skills.length < 5 && !skills.includes(trimmed)) {
      onSkillsChange([...skills, trimmed]);
      setSkillInput("");
    }
  }, [skillInput, skills, onSkillsChange]);

  const removeSkill = useCallback(
    (index: number) => {
      onSkillsChange(skills.filter((_, i) => i !== index));
    },
    [skills, onSkillsChange]
  );

  const handleSkillKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addSkill();
      }
    },
    [addSkill]
  );

  return (
    <div className="card-form" id="card-form">
      <div className="form-group">
        <label htmlFor="input-name">Name *</label>
        <input
          id="input-name"
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Your name"
          maxLength={40}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="input-tagline">Your Tagline</label>
        <input
          id="input-tagline"
          type="text"
          value={tagline}
          onChange={(e) => onTaglineChange(e.target.value)}
          placeholder="shipping code & catching waves"
          maxLength={60}
        />
        <span className="form-hint">Your funky one-liner</span>
      </div>

      {activeTab === "card" && (
        <>
          <div className="form-group">
            <label htmlFor="input-title">Title</label>
            <input
              id="input-title"
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Full Stack Developer"
              maxLength={40}
            />
            <span className="form-hint">Auto-formatted to Title Case</span>
          </div>

          <div className="form-group">
            <label>Skills (up to 5)</label>
            <div className="skills-input-row">
              <input
                id="input-skill"
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder={
                  skills.length >= 5 ? "Max 5 skills" : "e.g. React"
                }
                maxLength={20}
                disabled={skills.length >= 5}
              />
              <button
                type="button"
                className="btn-add-skill"
                onClick={addSkill}
                disabled={skills.length >= 5 || !skillInput.trim()}
                id="btn-add-skill"
              >
                Add
              </button>
            </div>
            {skills.length > 0 && (
              <div className="skills-pills">
                {skills.map((skill, i) => (
                  <span key={i} className="skill-pill">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(i)}
                      className="skill-pill__remove"
                      aria-label={`Remove ${skill}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
            {skills.length >= 5 && (
              <span className="form-hint form-hint--warn">
                Maximum 5 skills reached
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
