/* eslint-disable */
import React from "react";
// nodejs library to set properties for components
import PropTypes from "prop-types";
// nodejs library that concatenates classes
import classNames from "classnames";
import makeStyles from '@mui/styles/makeStyles';
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
// @mui/icons-material
import Favorite from "@mui/icons-material/Favorite";

import styles from "/styles/jss/nextjs-material-kit-pro/components/footerStyle.js";

const useStyles = makeStyles(styles);

const footerLinks = [
  ["/about-us", "About Us"],
  ["/services", "Services"],
  ["/tools", "Bankruptcy Tools"],
  ["/privacy-policy", "Privacy Policy"],
  ["/editorial-policy", "Editorial Policy"],
  ["/terms-and-conditions", "Terms & Conditions"],
];

export default function Footer(props) {
  const { children, content, theme, big, className } = props;
  const classes = useStyles();
  const themeType =
    theme === "transparent" || theme == undefined ? false : true;
  const footerClasses = classNames({
    [classes.footer]: true,
    [classes[theme]]: themeType,
    [classes.big]: big || children !== undefined,
    [className]: className !== undefined
  });
  const aClasses = classNames({
    [classes.a]: true
  });

  return (
    <footer className={footerClasses}>
      <div className={classes.container}>
        {children !== undefined ? (
          <div>
            <div className={classes.content}>{children}</div>
            <hr />
          </div>
        ) : (
          " "
        )}
        {content}
        <nav aria-label="Footer" style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center",
          gap: "0 22px", margin: "8px 0", fontSize: "0.95rem",
        }}>
          {footerLinks.map(([href, label]) => (
            <a key={href} href={href} style={{ color: "inherit", padding: "10px 0", textUnderlineOffset: "4px" }}>
              {label}
            </a>
          ))}
        </nav>
        <div className={classes.clearFix} />
      </div>
    </footer>
  );
}

Footer.propTypes = {
  theme: PropTypes.oneOf(["dark", "white", "transparent"]),
  big: PropTypes.bool,
  content: PropTypes.node.isRequired
};
