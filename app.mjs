import "./header/theme.mjs?v=0b96d036a23b";
import * as dialog from "./header/dialog.mjs?v=0b96d036a23b";
import "./header/github.mjs?v=0b96d036a23b";
import "./header/share.mjs?v=0b96d036a23b";
import * as dimensions from "./dimensions.mjs?v=0b96d036a23b";
import * as available from "./available-markets/available.mjs?v=0b96d036a23b";
import * as current from "./current-markets/current.mjs?v=0b96d036a23b";
import "./opacity.mjs?v=0b96d036a23b";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

