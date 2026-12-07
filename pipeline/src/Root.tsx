import React from "react";
import { Composition } from "remotion";
import { News } from "./News";
import news from "./news.json";
export const Root: React.FC = () => (
  <Composition id="News" component={News as React.FC<any>} width={1080} height={1920} fps={30}
    durationInFrames={Math.max(30, Math.round((news as any).total * 30))} defaultProps={news as any}
    calculateMetadata={async ({ props }) => ({ durationInFrames: Math.max(30, Math.round((props as any).total * 30)) })} />
);
