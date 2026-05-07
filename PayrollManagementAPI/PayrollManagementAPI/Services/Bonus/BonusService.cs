using Microsoft.EntityFrameworkCore;
using PayrollManagementAPI.Data;
using PayrollManagementAPI.Model;

namespace PayrollManagementAPI.Services.Bonus
{
    public class BonusService : IBonusService
    {
        private readonly ApplicationDBContext _context;

        public BonusService(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<List<BonusRecord>> GetBonusRecordsForYear(string financialYear)
        {
            return await _context.Tbl_BonusRecords
                                 .Include(b => b.Employee)
                                 .Where(b => b.FinancialYear == financialYear)
                                 .ToListAsync();
        }


        //public async Task<bool> ProcessAnnualBonus(string financialYear)
        //{
        //    var fyStartYear = int.Parse(financialYear.Split('-')[0]);
        //    var fyStartDate = new DateTime(fyStartYear, 4, 1);
        //    var fyEndDate = new DateTime(fyStartYear + 1, 3, 31);

        //    var activeEmployees = await _context.Employees.Where(e => e.IsActive && !e.IsDeleted).ToListAsync();


        //    foreach (var employee in activeEmployees)
        //    {
        //        if (employee.DateOfJoining == null) continue;

        //        if (employee.DateOfJoining.Value > fyEndDate)
        //        {
        //            continue;
        //        }

        //        DateTime effectiveStartDate = employee.DateOfJoining.Value > fyStartDate
        //                                      ? employee.DateOfJoining.Value
        //                                      : fyStartDate;

        //        int tenureInDays = (int)(fyEndDate - effectiveStartDate).TotalDays + 1;

        //        decimal calculatedBonus = 0;
        //        string appliedRule = "Not Eligible";
        //        decimal eligibleSalaryBase = 0;


        //        decimal currentGrossSalary = await _context.Tb_SalaryStructures
        //            .Where(ss => ss.EmployeeID == employee.ID && ss.SalaryComponent.ComponentType == "Earning" && !ss.IsDeleted)
        //            .SumAsync(ss => ss.Amount);

        //        if (currentGrossSalary > 0)
        //        {
        //            if (tenureInDays >= 365)
        //            {
        //                calculatedBonus = currentGrossSalary;
        //                eligibleSalaryBase = currentGrossSalary;
        //                appliedRule = "Full Year Rule";
        //            }
        //            else if (tenureInDays >= 180)
        //            {
        //                calculatedBonus = currentGrossSalary * 0.0833m;
        //                eligibleSalaryBase = currentGrossSalary;
        //                appliedRule = "Half Year Rule";
        //            }
        //        }

        //        // Create or Update the Bonus Record
        //        var existingRecord = await _context.Tbl_BonusRecords
        //            .FirstOrDefaultAsync(b => b.EmployeeID == employee.ID && b.FinancialYear == financialYear);

        //        if (existingRecord != null)
        //        {
        //            // Update existing record
        //            existingRecord.BonusAmount = calculatedBonus;
        //            existingRecord.AppliedRule = appliedRule;
        //            existingRecord.TenureInDays = tenureInDays;
        //            existingRecord.EligibleSalaryForCalculation = eligibleSalaryBase;
        //            existingRecord.CalculationDate = DateTime.UtcNow;
        //            existingRecord.Status = "Calculated";
        //        }
        //        else
        //        {
        //            // Create a new record
        //            var newRecord = new BonusRecord
        //            {
        //                EmployeeID = employee.ID,
        //                FinancialYear = financialYear,
        //                BonusAmount = calculatedBonus,
        //                AppliedRule = appliedRule,
        //                TenureInDays = tenureInDays,
        //                EligibleSalaryForCalculation = eligibleSalaryBase,
        //                CalculationDate = DateTime.UtcNow,
        //                Status = "Calculated"
        //            };
        //            _context.Tbl_BonusRecords.Add(newRecord);
        //        }
        //    }

        //    await _context.SaveChangesAsync();
        //    return true;
        //}

        public async Task<bool> ProcessAnnualBonus(string financialYear)
        {
            var fyStartYear = int.Parse(financialYear.Split('-')[0]);
            var fyStartDate = new DateTime(fyStartYear, 4, 1);
            var fyEndDate = new DateTime(fyStartYear + 1, 3, 31);

            int totalDaysInYear = DateTime.IsLeapYear(fyEndDate.Year) ? 366 : 365;

            var activeEmployees = await _context.Employees
                .Where(e => e.IsActive && !e.IsDeleted)
                .ToListAsync();

            foreach (var employee in activeEmployees)
            {
                if (employee.DateOfJoining == null) continue;

                if (employee.DateOfJoining.Value > fyEndDate) continue;

                DateTime effectiveStartDate = employee.DateOfJoining.Value > fyStartDate
                                              ? employee.DateOfJoining.Value
                                              : fyStartDate;

                TimeSpan difference = fyEndDate - effectiveStartDate;
                int tenureInDays = (int)difference.TotalDays + 1;

                decimal calculatedBonus = 0;
                string appliedRule = "Not Eligible";
                decimal eligibleSalaryBase = 0;

                decimal currentGrossSalary = await _context.Tb_SalaryStructures
                    .Where(ss => ss.EmployeeID == employee.ID && ss.SalaryComponent.ComponentType == "Earning" && ss.IsDeleted==false)
                    .SumAsync(ss => ss.Amount);

                if (currentGrossSalary > 0)
                {
                    eligibleSalaryBase = currentGrossSalary; 

                    if (tenureInDays >= totalDaysInYear)
                    {
                        calculatedBonus = currentGrossSalary;
                        appliedRule = "Full Year Bonus";
                    }
                    else if (tenureInDays >= 30) 
                    {

                        calculatedBonus = (currentGrossSalary * (decimal)tenureInDays) / (decimal)totalDaysInYear;
                        appliedRule = $"Pro-rata ({tenureInDays} Days)";
                    }
                    else
                    {
                        calculatedBonus = 0;
                        appliedRule = "Not Eligible (< 30 Days)";
                    }
                }

                var existingRecord = await _context.Tbl_BonusRecords
                    .FirstOrDefaultAsync(b => b.EmployeeID == employee.ID && b.FinancialYear == financialYear);

                if (existingRecord != null)
                {
                    existingRecord.BonusAmount = Math.Round(calculatedBonus, 2); // Round to 2 decimals
                    existingRecord.AppliedRule = appliedRule;
                    existingRecord.TenureInDays = tenureInDays;
                    existingRecord.EligibleSalaryForCalculation = eligibleSalaryBase;
                    existingRecord.CalculationDate = DateTime.UtcNow;
                    existingRecord.Status = "Calculated";
                }
                else
                {
                    var newRecord = new BonusRecord
                    {
                        EmployeeID = employee.ID,
                        FinancialYear = financialYear,
                        BonusAmount = Math.Round(calculatedBonus, 2), // Round to 2 decimals
                        AppliedRule = appliedRule,
                        TenureInDays = tenureInDays,
                        EligibleSalaryForCalculation = eligibleSalaryBase,
                        CalculationDate = DateTime.UtcNow,
                        Status = "Calculated"
                    };
                    _context.Tbl_BonusRecords.Add(newRecord);
                }
            }

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<BonusRecord> GetMyBonusRecordForYear(int employeeId, string financialYear)
        {
            return await _context.Tbl_BonusRecords
                                 .Include(b => b.Employee) // Still useful to have employee details
                                 .FirstOrDefaultAsync(b => b.EmployeeID == employeeId && b.FinancialYear == financialYear);
        }
    }
}
