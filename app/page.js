import InfoOuIntox from "../components/info-ou-intox/InfoOuIntox";
import styles from "./page.module.css";

/** Page de démonstration : monte simplement le module. */
export default function Home() {
  return <InfoOuIntox className={styles.fullHeight} />;
}
