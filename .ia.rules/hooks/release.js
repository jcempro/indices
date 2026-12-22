// A distribuição deste produto é exclusivamente pelo Pages.
function recusar() {
	throw new Error(
		'RELEASE_NAO_APLICAVEL: distribuição exclusiva pelo site',
	);
}
module.exports = {
	prepare: recusar,
	verify: recusar,
	projectVersion: recusar,
	prepareVersion: recusar,
	assemble: recusar,
};
