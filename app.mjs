import "./header/theme.mjs?v=cb6b3a5e1412";
import * as dialog from "./header/dialog.mjs?v=cb6b3a5e1412";
import "./header/github.mjs?v=cb6b3a5e1412";
import "./header/share.mjs?v=cb6b3a5e1412";
import * as dimensions from "./dimensions.mjs?v=cb6b3a5e1412";
import * as available from "./available-markets/available.mjs?v=cb6b3a5e1412";
import * as current from "./current-markets/current.mjs?v=cb6b3a5e1412";
import "./opacity.mjs?v=cb6b3a5e1412";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

