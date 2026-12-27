import "./ProjectesButton.css"

// Pair of buttons. firstProps / secondProps are passed to each <button>
// (onClick, type, disabled, aria-*…); both default to type="button".
const ProjectesButton = ({ text, firstBg, secondBg, secondText, border, secondTextColor, firstProps, secondProps }) => {
  return (
    <div className="projectes-button-wrapper">
      <button type="button" {...firstProps} className="projectes-button-buttons" style={{background: firstBg}}>{text}</button>
      <button type="button" {...secondProps} className="projectes-button-buttons" style={{background: secondBg, border: border, color: secondTextColor}}>{secondText}</button>
    </div>
  );
};

export default ProjectesButton;
