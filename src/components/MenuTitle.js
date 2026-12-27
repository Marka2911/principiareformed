import "./MenuTitle.css";
import ProjectesButton from "./ProjectesButton";
const MenuTitle = ({
  title,
  subtitle,
  description,
  subdescription,
  subestdescription,
  backgroundColor,
  secondText,
  buttons,
  border,
  text,
  firstBg,
  secondBg,
  secondTextColor,
  firstProps,
  secondProps,
  className = "",
  children,
}) => {
  return (
    <div className={`menu-title ${className}`.trim()} style={{ backgroundColor }}>
      <div className="menu-title-wrapper" data-reveal>
        <div className="menu-title-title">{title}</div>
        <div className="menu-title-subtitle">{subtitle}</div>
        {[description, subdescription, subestdescription].filter(Boolean).map((text, index) => (
          <div className="menu-title-description" key={index}>{text}</div>
        ))}
        {buttons && <ProjectesButton text={text} firstBg={firstBg} secondBg={secondBg} secondText={secondText} border={border} secondTextColor={secondTextColor} firstProps={firstProps} secondProps={secondProps}/>}
        {children}
      </div>
    </div>
  );
};

export default MenuTitle;
