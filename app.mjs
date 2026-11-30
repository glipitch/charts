import "./header/theme.mjs?v=e2e862c83943";
import * as dialog from "./header/dialog.mjs?v=e2e862c83943";
import "./header/github.mjs?v=e2e862c83943";
import "./header/share.mjs?v=e2e862c83943";
import * as dimensions from "./dimensions.mjs?v=e2e862c83943";
import * as available from "./available-markets/available.mjs?v=e2e862c83943";
import * as current from "./current-markets/current.mjs?v=e2e862c83943";
import "./opacity.mjs?v=e2e862c83943";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

