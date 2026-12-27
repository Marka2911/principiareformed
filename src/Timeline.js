import llibres from "./data/llibres";

// Home "Trajectòria" list: the publications, as in Figma HOME.
function Timeline() {
    return (
        <ul className="timeline">
            {llibres.map(({ homeTitle, description }) => (
                <li className="timeline-item" key={homeTitle}>
                    <div className="timeline-dot" aria-hidden="true"></div>
                    <div className="timeline-content">
                        <div className="timeline-title">{homeTitle}</div>
                        <div className="timeline-description">{description}</div>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default Timeline;
