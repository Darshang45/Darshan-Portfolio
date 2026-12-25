import { socialImgs } from "../constants";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container flex flex-col items-center">
        <div className="flex flex-col items-center">
          {/* <p>Terms & Conditions</p> */}
        </div>
        <div className="socials">
          {socialImgs.map((socialImg, index) => (
            <div key={index} className="icon">
              <a
                href={socialImg.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={socialImg.imgPath} alt="social icon" />
              </a>
            </div>
          ))}
        </div>
        <br></br>
        <div className="flex flex-col items-center">
          <p className="text-center md:text-end">
            © {new Date().getFullYear()} Darshan Gaikwad. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
