import "./header/theme.mjs?v=a112f9aa13dc";
import * as dialog from "./header/dialog.mjs?v=a112f9aa13dc";
import "./header/github.mjs?v=a112f9aa13dc";
import "./header/share.mjs?v=a112f9aa13dc";
import * as dimensions from "./dimensions.mjs?v=a112f9aa13dc";
import * as available from "./available-markets/available.mjs?v=a112f9aa13dc";
import * as current from "./current-markets/current.mjs?v=a112f9aa13dc";
import "./opacity.mjs?v=a112f9aa13dc";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

