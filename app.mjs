import "./header/theme.mjs?v=77be5bd86eef";
import * as dialog from "./header/dialog.mjs?v=77be5bd86eef";
import "./header/github.mjs?v=77be5bd86eef";
import "./header/share.mjs?v=77be5bd86eef";
import * as dimensions from "./dimensions.mjs?v=77be5bd86eef";
import * as available from "./available-markets/available.mjs?v=77be5bd86eef";
import * as current from "./current-markets/current.mjs?v=77be5bd86eef";
import "./opacity.mjs?v=77be5bd86eef";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

