const fs = require('fs');
const path = require('path');

/**
 * DEPLOYMENT SAFETY SCRIPT
 * Fixes hardcoded keys and deployment conflicts
 */

class DeploymentSafetyFixer {
  constructor() {
    this.fixes = [];
    this.backups = [];
  }

  /**
   * 1. FIX HARDCODED KEYS IN FRONTEND
   */
  fixFrontendHardcodedKeys() {
    console.log('\n🔧 FIXING FRONTEND HARDCODED KEYS');
    console.log('==================================');

    const fundWalletPath = path.join(__dirname, '../frontend/src/pages/fund-wallet/FundWallet.jsx');
    
    if (!fs.existsSync(fundWalletPath)) {
      console.log('❌ FundWallet.jsx not found');
      return false;
    }

    try {
      // Read current content
      const content = fs.readFileSync(fundWalletPath, 'utf8');
      
      // Create backup
      const backupPath = `${fundWalletPath}.backup.${Date.now()}`;
      fs.writeFileSync(backupPath, content);
      this.backups.push(backupPath);
      console.log(`📋 Backup created: ${backupPath}`);

      // Fix hardcoded Paystack key
      let fixedContent = content.replace(
        /key:\s*paystackData\.public_key\s*\|\|\s*process\.env\.REACT_APP_PAYSTACK_PUBLIC_KEY\s*\|\|\s*['"`]pk_live_[^'"`]+['"`]/g,
        'key: process.env.REACT_APP_PAYSTACK_PUBLIC_KEY'
      );

      // Fix hardcoded Flutterwave key
      fixedContent = fixedContent.replace(
        /public_key:\s*flutterwaveData\.public_key\s*\|\|\s*process\.env\.REACT_APP_FLUTTERWAVE_PUBLIC_KEY\s*\|\|\s*['"`]FLWPUBK-[^'"`]+['"`]/g,
        'public_key: process.env.REACT_APP_FLUTTERWAVE_PUBLIC_KEY'
      );

      // Write fixed content
      fs.writeFileSync(fundWalletPath, fixedContent);
      console.log('✅ Fixed hardcoded keys in FundWallet.jsx');
      this.fixes.push('Removed hardcoded payment keys from frontend');

      return true;
    } catch (error) {
      console.log('❌ Error fixing frontend keys:', error.message);
      return false;
    }
  }

  /**
   * 2. CLEAN UP DIST FOLDER
   */
  cleanDistFolder() {
    console.log('\n🧹 CLEANING DIST FOLDER');
    console.log('========================');

    const distPath = path.join(__dirname, '../frontend/dist');
    
    if (!fs.existsSync(distPath)) {
      console.log('✅ No dist folder found (clean)');
      return true;
    }

    try {
      // Remove dist folder completely
      fs.rmSync(distPath, { recursive: true, force: true });
      console.log('✅ Removed dist folder with potentially hardcoded keys');
      this.fixes.push('Cleaned dist folder');
      
      return true;
    } catch (error) {
      console.log('❌ Error cleaning dist folder:', error.message);
      return false;
    }
  }

  /**
   * 3. GENERATE SUMMARY REPORT
   */
  generateReport() {
    console.log('\n📊 DEPLOYMENT SAFETY REPORT');
    console.log('=============================');
    
    console.log('Fixes Applied: ' + this.fixes.length);
    this.fixes.forEach((fix, index) => {
      console.log('  ' + (index + 1) + '. ' + fix);
    });
    
    if (this.backups.length > 0) {
      console.log('\nBackups Created: ' + this.backups.length);
      this.backups.forEach(backup => {
        console.log('  📋 ' + backup);
      });
    }
    
    console.log('\n✅ DEPLOYMENT SAFETY IMPROVEMENTS COMPLETE');
    console.log('\n🚀 NEXT STEPS:');
    console.log('1. Update your environment variables');
    console.log('2. Test payment flow in development');
    console.log('3. Use deployment platform secrets for production keys');
    
    return {
      fixesApplied: this.fixes.length,
      backupsCreated: this.backups.length,
      success: this.fixes.length > 0
    };
  }

  /**
   * RUN ALL FIXES
   */
  async runAllFixes() {
    console.log('🔧 DEPLOYMENT SAFETY FIXER');
    console.log('===========================');
    console.log('Started at: ' + new Date().toISOString());

    try {
      this.fixFrontendHardcodedKeys();
      this.cleanDistFolder();
      
      return this.generateReport();
    } catch (error) {
      console.error('❌ Safety fixer failed:', error.message);
      return { success: false, error: error.message };
    }
  }
}

// Run fixes if called directly
if (require.main === module) {
  const fixer = new DeploymentSafetyFixer();
  fixer.runAllFixes()
    .then(results => {
      console.log('\n✅ Safety fixes completed');
      process.exit(results.success ? 0 : 1);
    })
    .catch(error => {
      console.error('\n❌ Safety fixer error:', error.message);
      process.exit(1);
    });
}

module.exports = DeploymentSafetyFixer;