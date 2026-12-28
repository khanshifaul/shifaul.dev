"use client";

import Script from "next/script";
import type { FC } from "react";

interface PlerdyProps {
  siteHashCode: string;
  suid: number;
}

const Plerdy: FC<PlerdyProps> = ({ siteHashCode, suid }) => {
  return (
    <Script
      id={`plerdy-init-${siteHashCode}`}
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          (function(w,d){
            w.__plerdyCode=1;
            w._protocol=w.location.protocol=="https:"?"https://":"http://";
            w._site_hash_code=${JSON.stringify(siteHashCode)};
            w._suid=${JSON.stringify(suid)};
            var s=d.createElement("script");
            s.async=true;
            s.referrerPolicy="strict-origin-when-cross-origin";
            s.src="https://a.plerdy.com/public/js/click/main.js?v="+Math.random();
            d.head.appendChild(s);
          })(window,document);
        `,
      }}
    />
  );
};

export default Plerdy;
