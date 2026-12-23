// ?exemplo abre o ateliê com dados inventados, sem login e sem tocar no banco
(/[?&]exemplo(=|&|$)/.test(location.search)?['exemplo']:['firebase-app-compat','firebase-auth-compat','firebase-firestore-compat']).forEach(function(x){document.write('<script src="/lib/'+x+'.js"><\/script>')});
