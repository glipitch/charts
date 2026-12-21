import "./header/theme.mjs?v=c373183c0509";
import * as dialog from "./header/dialog.mjs?v=c373183c0509";
import "./header/github.mjs?v=c373183c0509";
import "./header/share.mjs?v=c373183c0509";
import * as dimensions from "./dimensions.mjs?v=c373183c0509";
import * as available from "./available-markets/available.mjs?v=c373183c0509";
import * as current from "./current-markets/current.mjs?v=c373183c0509";
import "./opacity.mjs?v=c373183c0509";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

