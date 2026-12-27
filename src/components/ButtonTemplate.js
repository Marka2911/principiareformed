import './ButtonTemplate.css';
const ButtonTemplate = ({
  text,
  icon: Icon,
  border,
  background,
  color,
  as: Component = "button",
  className = "",
  ...props
}) => {
  return (
    <Component
      {...props}
      className={`template-button ${className}`.trim()}
      style={{backgroundColor: background, border: border, color: color}}
    >
      {Icon && <Icon />}
      {text}
    </Component>
  );
};

export default ButtonTemplate;
